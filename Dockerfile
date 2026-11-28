FROM node:24-slim

WORKDIR /app

COPY package.json server.js ./
COPY src ./src
COPY public ./public
COPY auto_import/README.txt ./auto_import/README.txt

ENV HOST=0.0.0.0
ENV PORT=3456
ENV DATA_DIR=/data
ENV DISABLE_AUTO_IMPORT=1

RUN mkdir -p /data /data/recordings

EXPOSE 3456

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3456) + '/api/health').then(r => { if (!r.ok) process.exit(1); }).catch(() => process.exit(1))"

CMD ["node", "--no-warnings", "server.js"]
