const INTERVAL_WEEKS_TAG = /\[EQ_INTERVAL_WEEKS:(\d+)\]/;
const INTERVAL_MONTHS_TAG = /\[EQ_INTERVAL_MONTHS:(\d+)\]/;

export function formatDate(dateString) {
  if (!dateString) {
    return "No date";
  }

  return new Date(dateString).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(dateString) {
  if (!dateString) {
    return "No time";
  }

  return new Date(dateString).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function addWeeks(dateString, weeks) {
  if (!dateString || !weeks) {
    return null;
  }

  const nextDate = new Date(dateString);

  if (Number.isNaN(nextDate.getTime())) {
    return null;
  }

  nextDate.setDate(nextDate.getDate() + Number(weeks) * 7);
  return nextDate.toISOString();
}

export function addMonths(dateString, months) {
  if (!dateString || !months) {
    return null;
  }

  const nextDate = new Date(dateString);

  if (Number.isNaN(nextDate.getTime())) {
    return null;
  }

  nextDate.setMonth(nextDate.getMonth() + Number(months));
  return nextDate.toISOString();
}

export function getNextMonthlyDueDate(dateString, referenceDate = new Date()) {
  if (!dateString) {
    return null;
  }

  const sourceDate = new Date(dateString);

  if (Number.isNaN(sourceDate.getTime())) {
    return null;
  }

  const dueDate = new Date(sourceDate);
  dueDate.setHours(12, 0, 0, 0);
  dueDate.setMonth(dueDate.getMonth() + 1);

  return dueDate.toISOString();
}

export function getNextMonthlyDueDateFromDay(dayOfMonth, referenceDate = new Date()) {
  if (!dayOfMonth) {
    return null;
  }

  const targetDay = Number(dayOfMonth);

  if (Number.isNaN(targetDay) || targetDay < 1 || targetDay > 31) {
    return null;
  }

  const dueDate = new Date(referenceDate);
  dueDate.setHours(12, 0, 0, 0);
  dueDate.setMonth(dueDate.getMonth() + 1, 1);

  const daysInNextMonth = new Date(
    dueDate.getFullYear(),
    dueDate.getMonth() + 1,
    0
  ).getDate();

  dueDate.setDate(Math.min(targetDay, daysInNextMonth));
  return dueDate.toISOString();
}

export function parseEventNotes(notes) {
  const rawNotes = String(notes || "");
  const intervalWeeksMatch = rawNotes.match(INTERVAL_WEEKS_TAG);
  const intervalMonthsMatch = rawNotes.match(INTERVAL_MONTHS_TAG);
  const intervalWeeks = intervalWeeksMatch ? Number(intervalWeeksMatch[1]) : null;
  const intervalMonths = intervalMonthsMatch ? Number(intervalMonthsMatch[1]) : null;
  const displayNotes = rawNotes
    .replace(INTERVAL_WEEKS_TAG, "")
    .replace(INTERVAL_MONTHS_TAG, "")
    .trim();

  return {
    displayNotes,
    intervalWeeks,
    intervalMonths,
  };
}

export function buildEventNotes(notes, { intervalWeeks = null, intervalMonths = null } = {}) {
  const baseNotes = String(notes || "")
    .replace(INTERVAL_WEEKS_TAG, "")
    .replace(INTERVAL_MONTHS_TAG, "")
    .trim();
  const tags = [];

  if (intervalWeeks) {
    tags.push(`[EQ_INTERVAL_WEEKS:${intervalWeeks}]`);
  }

  if (intervalMonths) {
    tags.push(`[EQ_INTERVAL_MONTHS:${intervalMonths}]`);
  }

  if (!tags.length) {
    return baseNotes;
  }

  return `${baseNotes}${baseNotes ? "\n" : ""}${tags.join("\n")}`;
}

export function groupItemsByDate(items, getDateValue) {
  return items.reduce((groups, item) => {
    const key = formatDate(getDateValue(item));
    const current = groups[key] || [];
    current.push(item);
    groups[key] = current;
    return groups;
  }, {});
}

export function calculateShowDayTimeline({
  showTime,
  driveMinutes,
  tackUpMinutes,
  warmUpMinutes,
  bufferMinutes,
}) {
  if (!showTime) {
    return null;
  }

  const showDate = new Date(showTime);
  const warmUpStart = new Date(showDate.getTime() - (warmUpMinutes + bufferMinutes) * 60000);
  const tackUpStart = new Date(warmUpStart.getTime() - tackUpMinutes * 60000);
  const arrivalTime = new Date(tackUpStart.getTime());
  const leaveBarnTime = new Date(arrivalTime.getTime() - driveMinutes * 60000);

  return {
    leaveBarnTime,
    arrivalTime,
    tackUpStart,
    warmUpStart,
    showTime: showDate,
  };
}

export function getMonthlyExpenseTotal(expenses) {
  const now = new Date();

  return expenses.reduce((total, expense) => {
    const expenseDate = new Date(expense.date);
    const isCurrentMonth =
      expenseDate.getMonth() === now.getMonth() && expenseDate.getFullYear() === now.getFullYear();

    return isCurrentMonth ? total + Number(expense.amount || 0) : total;
  }, 0);
}
