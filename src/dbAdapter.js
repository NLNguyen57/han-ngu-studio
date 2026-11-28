const { DatabaseSync } = require('node:sqlite');

function encodeArg(val) {
  if (val === null || val === undefined) {
    return { type: 'null' };
  }
  if (typeof val === 'boolean') {
    return { type: 'integer', value: val ? '1' : '0' };
  }
  if (typeof val === 'number') {
    if (Number.isInteger(val)) {
      return { type: 'integer', value: String(val) };
    }
    if (Number.isFinite(val)) {
      return { type: 'float', value: val };
    }
    return { type: 'null' };
  }
  if (Buffer.isBuffer(val)) {
    return { type: 'blob', base64: val.toString('base64') };
  }
  return { type: 'text', value: String(val) };
}

function decodeCell(cell) {
  if (!cell || cell.type === 'null') return null;
  if (cell.type === 'integer' || cell.type === 'float') return Number(cell.value);
  if (cell.type === 'blob') return Buffer.from(cell.base64 || '', 'base64');
  return cell.value ?? null;
}

function normalizeTursoUrl(rawUrl) {
  let u = String(rawUrl || '').trim();
  if (u.startsWith('libsql://')) {
    u = 'https://' + u.slice('libsql://'.length);
  }
  u = u.replace(/\/+$/, '');
  if (u.endsWith('/v2/pipeline')) {
    return u;
  }
  return `${u}/v2/pipeline`;
}

function parseRows(result) {
  const cols = result?.cols || [];
  const rows = result?.rows || [];
  return rows.map((row) => {
    const obj = {};
    for (let i = 0; i < cols.length; i++) {
      const colName = cols[i]?.name ?? `col_${i}`;
      obj[colName] = decodeCell(row[i]);
    }
    return obj;
  });
}

class TursoHttpAdapter {
  constructor(url, authToken) {
    this.isRemote = true;
    this.endpoint = normalizeTursoUrl(url);
    this.authToken = String(authToken || '').trim();
  }

  async _pipeline(requests) {
    const res = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.authToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests }),
      signal: AbortSignal.timeout(25000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Turso HTTP ${res.status}: ${errText.slice(0, 300)}`);
    }

    const data = await res.json();
    const results = data.results || [];
    for (const item of results) {
      if (item.type === 'error') {
        throw new Error(`Turso SQL error: ${item.error?.message || JSON.stringify(item.error)}`);
      }
    }
    return results;
  }

  async all(sql, params = []) {
    const args = (params || []).map(encodeArg);
    const results = await this._pipeline([
      { type: 'execute', stmt: { sql, args } },
      { type: 'close' },
    ]);
    return parseRows(results[0]?.response?.result);
  }

  async get(sql, params = []) {
    const rows = await this.all(sql, params);
    return rows[0] || null;
  }

  async run(sql, params = []) {
    const args = (params || []).map(encodeArg);
    const results = await this._pipeline([
      { type: 'execute', stmt: { sql, args } },
      { type: 'close' },
    ]);
    const result = results[0]?.response?.result || {};
    return {
      changes: Number(result.affected_row_count || 0),
      lastInsertRowid: result.last_insert_rowid != null ? Number(result.last_insert_rowid) : null,
    };
  }

  async batch(statements = [], { transactional = true } = {}) {
    if (!statements.length) return [];
    const execReqs = statements.map((s) => ({
      type: 'execute',
      stmt: {
        sql: s.sql,
        args: (s.params || []).map(encodeArg),
      },
    }));

    if (transactional) {
      const reqs = [
        { type: 'execute', stmt: { sql: 'BEGIN', args: [] } },
        ...execReqs,
        { type: 'execute', stmt: { sql: 'COMMIT', args: [] } },
        { type: 'close' },
      ];
      const results = await this._pipeline(reqs);
      return results.slice(1, -2).map((r) => {
        const resObj = r?.response?.result || {};
        return {
          changes: Number(resObj.affected_row_count || 0),
          lastInsertRowid: resObj.last_insert_rowid != null ? Number(resObj.last_insert_rowid) : null,
        };
      });
    }

    const out = [];
    const CHUNK = 80;
    for (let i = 0; i < execReqs.length; i += CHUNK) {
      const slice = execReqs.slice(i, i + CHUNK);
      const results = await this._pipeline([...slice, { type: 'close' }]);
      for (let j = 0; j < slice.length; j++) {
        const resObj = results[j]?.response?.result || {};
        out.push({
          changes: Number(resObj.affected_row_count || 0),
          lastInsertRowid: resObj.last_insert_rowid != null ? Number(resObj.last_insert_rowid) : null,
        });
      }
    }
    return out;
  }

  async execStatements(sqlList = []) {
    const clean = sqlList.map((s) => String(s || '').trim()).filter(Boolean);
    if (!clean.length) return;
    await this.batch(clean.map((sql) => ({ sql, params: [] })), { transactional: false });
  }

  async close() {}
}

class LocalSqliteAdapter {
  constructor(dbPath) {
    this.isRemote = false;
    this.db = new DatabaseSync(dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  }

  _norm(params = []) {
    return (params || []).map((p) => (p === undefined ? null : p));
  }

  async all(sql, params = []) {
    const rows = this.db.prepare(sql).all(...this._norm(params));
    return rows.map((r) => ({ ...r }));
  }

  async get(sql, params = []) {
    const row = this.db.prepare(sql).get(...this._norm(params));
    return row ? { ...row } : null;
  }

  async run(sql, params = []) {
    const info = this.db.prepare(sql).run(...this._norm(params));
    return {
      changes: Number(info.changes || 0),
      lastInsertRowid: info.lastInsertRowid != null ? Number(info.lastInsertRowid) : null,
    };
  }

  async batch(statements = [], { transactional = true } = {}) {
    if (!statements.length) return [];
    const out = [];
    if (transactional) this.db.exec('BEGIN');
    try {
      for (const s of statements) {
        const info = this.db.prepare(s.sql).run(...this._norm(s.params));
        out.push({
          changes: Number(info.changes || 0),
          lastInsertRowid: info.lastInsertRowid != null ? Number(info.lastInsertRowid) : null,
        });
      }
      if (transactional) this.db.exec('COMMIT');
    } catch (err) {
      if (transactional) {
        try { this.db.exec('ROLLBACK'); } catch (_) {}
      }
      throw err;
    }
    return out;
  }

  async execStatements(sqlList = []) {
    for (const s of sqlList) {
      const trimmed = String(s || '').trim();
      if (trimmed) this.db.exec(trimmed);
    }
  }

  async close() {
    try { this.db.close(); } catch (_) {}
  }
}

function createDbAdapter({ dbPath, tursoUrl, tursoToken }) {
  if (tursoUrl && tursoToken) {
    return new TursoHttpAdapter(tursoUrl, tursoToken);
  }
  return new LocalSqliteAdapter(dbPath);
}

module.exports = {
  createDbAdapter,
  TursoHttpAdapter,
  LocalSqliteAdapter,
};
