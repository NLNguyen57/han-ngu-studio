// Thuật toán SM-2 (Spaced Repetition System) cho ôn tập từ vựng

const QUALITY_LABELS = {
  1: 'Quên',
  3: 'Khó',
  4: 'Tốt',
  5: 'Dễ',
};

function calculateSM2(card, quality) {
  const q = Number(quality);
  let ef = Number(card.ease_factor || 2.5);
  let reps = Number(card.repetitions || 0);
  let lapses = Number(card.lapses || 0);
  let intervalDays = Number(card.interval_days || 0);

  if (q === 1) {
    // Quên -> học lại sau ~10 phút (0.007 ngày)
    reps = 0;
    lapses += 1;
    intervalDays = 0.007;
    ef = Math.max(1.3, Number((ef - 0.2).toFixed(2)));
  } else if (q === 3) {
    // Khó
    if (reps === 0) {
      intervalDays = 1;
    } else {
      intervalDays = Math.max(1, Math.round(Math.max(1, intervalDays) * 1.2));
    }
    ef = Math.max(1.3, Number((ef - 0.15).toFixed(2)));
    reps += 1;
  } else if (q === 4) {
    // Tốt
    if (reps === 0) {
      intervalDays = 1;
    } else if (reps === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.max(1, Math.round(intervalDays * ef));
    }
    reps += 1;
  } else if (q === 5) {
    // Dễ
    if (reps === 0) {
      intervalDays = 4;
    } else if (reps === 1) {
      intervalDays = 10;
    } else {
      intervalDays = Math.max(1, Math.round(intervalDays * ef * 1.3));
    }
    ef = Math.min(3.2, Number((ef + 0.15).toFixed(2)));
    reps += 1;
  } else {
    throw new Error('Quality không hợp lệ (chấp nhận 1, 3, 4, 5)');
  }

  let status = 'learning';
  if (q === 1) {
    status = 'learning';
  } else if (intervalDays >= 21) {
    status = 'mastered';
  } else if (reps >= 1) {
    status = 'review';
  }

  const now = new Date();
  const dueMs = now.getTime() + intervalDays * 86400 * 1000;
  const dueAt = new Date(dueMs).toISOString();

  return {
    ease_factor: ef,
    interval_days: intervalDays,
    repetitions: reps,
    lapses,
    status,
    due_at: dueAt,
    last_reviewed_at: now.toISOString(),
  };
}

function formatIntervalVi(days) {
  if (days < 0.02) {
    const mins = Math.max(1, Math.round(days * 24 * 60));
    return `${mins} phút`;
  }
  if (days < 1) {
    const hrs = Math.max(1, Math.round(days * 24));
    return `${hrs} giờ`;
  }
  if (days < 30) {
    const d = Math.round(days);
    return `${d} ngày`;
  }
  if (days < 365) {
    const m = Math.round(days / 30);
    return `${m} tháng`;
  }
  const y = (days / 365).toFixed(1);
  return `${y} năm`;
}

function previewIntervals(card) {
  return {
    1: formatIntervalVi(calculateSM2(card, 1).interval_days),
    3: formatIntervalVi(calculateSM2(card, 3).interval_days),
    4: formatIntervalVi(calculateSM2(card, 4).interval_days),
    5: formatIntervalVi(calculateSM2(card, 5).interval_days),
  };
}

module.exports = {
  QUALITY_LABELS,
  calculateSM2,
  formatIntervalVi,
  previewIntervals,
};
