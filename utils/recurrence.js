const LEGACY_REPEAT = {
    None: { frequency: "none", interval: 1, unit: "day" },
    Daily: { frequency: "daily", interval: 1, unit: "day" },
    Weekly: { frequency: "weekly", interval: 1, unit: "week" },
    "Every 2 weeks": { frequency: "biweekly", interval: 2, unit: "week" },
    Monthly: { frequency: "monthly", interval: 1, unit: "month" },
    Yearly: { frequency: "yearly", interval: 1, unit: "year" },
    Custom: { frequency: "custom", interval: 1, unit: "day" }
};

const UNITS = ["day", "week", "month", "year"];
const FREQUENCIES = ["none", "daily", "weekly", "biweekly", "monthly", "yearly", "custom"];
const EARLY_OFFSETS = new Set([0, 60, 1440, 2880]);
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

class ReminderInputError extends Error {
    constructor(message) {
        super(message);
        this.name = "ReminderInputError";
        this.statusCode = 400;
    }
}

function fromLegacyRepeat(repeat) {
    const mapped = LEGACY_REPEAT[repeat] || LEGACY_REPEAT.None;
    return {
        frequency: mapped.frequency,
        interval: mapped.interval,
        unit: mapped.unit,
        weekDays: [],
        monthDay: null,
        anchorMonth: null,
        anchorDay: null,
        ends: "never",
        endDate: null
    };
}

function toLegacyRepeat(recurrence) {
    if (!recurrence) {
        return "None";
    }
    switch (recurrence.frequency) {
        case "daily":
            return recurrence.interval === 1 ? "Daily" : "Custom";
        case "weekly":
            return recurrence.interval === 1 ? "Weekly" : "Custom";
        case "biweekly":
            return "Every 2 weeks";
        case "monthly":
            return recurrence.interval === 1 ? "Monthly" : "Custom";
        case "yearly":
            return recurrence.interval === 1 ? "Yearly" : "Custom";
        case "custom":
            return "Custom";
        default:
            return "None";
    }
}

function sanitizeRecurrence(raw, fallbackRepeat) {
    const source = raw && typeof raw === "object" ? raw : fromLegacyRepeat(fallbackRepeat);
    const interval = Math.max(1, Number(source.interval) || 1);
    const unit = UNITS.includes(source.unit) ? source.unit : "day";
    const frequency = FREQUENCIES.includes(source.frequency) ? source.frequency : "none";
    const weekDays = Array.isArray(source.weekDays)
        ? [...new Set(source.weekDays.map((day) => Number(day)).filter((day) => day >= 0 && day <= 6))].sort()
        : [];
    const monthDayNumber = Number(source.monthDay);
    const monthDay = Number.isInteger(monthDayNumber) && monthDayNumber >= 1 && monthDayNumber <= 31
        ? monthDayNumber
        : null;
    const anchorMonthNumber = Number(source.anchorMonth);
    const anchorMonth = Number.isInteger(anchorMonthNumber) && anchorMonthNumber >= 1 && anchorMonthNumber <= 12
        ? anchorMonthNumber
        : null;
    const anchorDayNumber = Number(source.anchorDay);
    const anchorDay = Number.isInteger(anchorDayNumber) && anchorDayNumber >= 1 && anchorDayNumber <= 31
        ? anchorDayNumber
        : null;
    const ends = source.ends === "on_date" ? "on_date" : "never";
    let endDate = null;
    if (ends === "on_date" && source.endDate) {
        const parsed = normalizeDateString(source.endDate);
        endDate = parsed ? dateOnlyUtc(parsed) : null;
    }

    return {
        frequency,
        interval,
        unit,
        weekDays,
        monthDay,
        anchorMonth,
        anchorDay,
        ends,
        endDate
    };
}

function isValidTimeZone(timeZone) {
    if (typeof timeZone !== "string" || !timeZone.trim()) {
        return false;
    }
    try {
        Intl.DateTimeFormat("en-US", { timeZone: timeZone.trim() });
        return true;
    } catch (error) {
        return false;
    }
}

function normalizeDateString(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        return value.toISOString().slice(0, 10);
    }
    if (typeof value !== "string") {
        return null;
    }
    const match = value.trim().slice(0, 10).match(DATE_PATTERN);
    if (!match) {
        return null;
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
        return null;
    }
    return `${match[1]}-${match[2]}-${match[3]}`;
}

function normalizeTimeString(value) {
    if (typeof value !== "string") {
        return null;
    }
    const match = value.trim().match(TIME_PATTERN);
    return match ? `${match[1]}:${match[2]}` : null;
}

function daysInMonth(year, month) {
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function splitDate(ymd) {
    const [year, month, day] = ymd.split("-").map(Number);
    return { year, month, day };
}

function formatYmd({ year, month, day }) {
    return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function dateOnlyUtc(ymd) {
    return new Date(`${ymd}T00:00:00.000Z`);
}

function addDaysYmd(ymd, days) {
    const { year, month, day } = splitDate(ymd);
    const shifted = new Date(Date.UTC(year, month - 1, day + days));
    return formatYmd({
        year: shifted.getUTCFullYear(),
        month: shifted.getUTCMonth() + 1,
        day: shifted.getUTCDate()
    });
}

function addMonthsYmd(ymd, months, anchorDay) {
    const { year, month } = splitDate(ymd);
    const total = year * 12 + (month - 1) + months;
    const nextYear = Math.floor(total / 12);
    const nextMonth = (total % 12) + 1;
    const day = Math.min(anchorDay, daysInMonth(nextYear, nextMonth));
    return formatYmd({ year: nextYear, month: nextMonth, day });
}

function compareYmd(left, right) {
    if (left === right) return 0;
    return left < right ? -1 : 1;
}

function timezoneOffsetMs(utcMs, timeZone) {
    const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
    const parts = Object.fromEntries(
        formatter.formatToParts(new Date(utcMs))
            .filter((part) => part.type !== "literal")
            .map((part) => [part.type, part.value])
    );
    let hour = Number(parts.hour);
    let day = Number(parts.day);
    let month = Number(parts.month);
    let year = Number(parts.year);
    if (hour === 24) {
        hour = 0;
        const rolled = addDaysYmd(formatYmd({ year, month, day }), 1);
        year = splitDate(rolled).year;
        month = splitDate(rolled).month;
        day = splitDate(rolled).day;
    }
    const asUtc = Date.UTC(year, month - 1, day, hour, Number(parts.minute), Number(parts.second));
    return asUtc - utcMs;
}

// Convert a wall-clock time in an IANA zone to a UTC instant.
// A second pass keeps the result stable across daylight-saving gaps.
function zonedLocalToUtc(ymd, time, timeZone) {
    const { year, month, day } = splitDate(ymd);
    const [hour, minute] = time.split(":").map(Number);
    const utcGuess = Date.UTC(year, month - 1, day, hour, minute, 0);
    const firstOffset = timezoneOffsetMs(utcGuess, timeZone);
    const adjusted = utcGuess - firstOffset;
    const secondOffset = timezoneOffsetMs(adjusted, timeZone);
    return new Date(utcGuess - secondOffset);
}

function advanceDate(ymd, recurrence) {
    const interval = Math.max(1, Number(recurrence.interval) || 1);
    const anchorDay = recurrence.anchorDay || recurrence.monthDay || splitDate(ymd).day;
    const anchorMonth = recurrence.anchorMonth || splitDate(ymd).month;

    switch (recurrence.frequency) {
        case "daily":
            return addDaysYmd(ymd, interval);
        case "weekly":
            return addDaysYmd(ymd, 7 * interval);
        case "biweekly":
            return addDaysYmd(ymd, 14);
        case "monthly":
            return addMonthsYmd(ymd, interval, anchorDay);
        case "yearly": {
            const { year } = splitDate(ymd);
            const nextYear = year + interval;
            const day = Math.min(anchorDay, daysInMonth(nextYear, anchorMonth));
            return formatYmd({ year: nextYear, month: anchorMonth, day });
        }
        case "custom":
            if (recurrence.unit === "week") {
                return addDaysYmd(ymd, 7 * interval);
            }
            if (recurrence.unit === "month") {
                return addMonthsYmd(ymd, interval, anchorDay);
            }
            if (recurrence.unit === "year") {
                const { year } = splitDate(ymd);
                const nextYear = year + interval;
                const day = Math.min(anchorDay, daysInMonth(nextYear, anchorMonth));
                return formatYmd({ year: nextYear, month: anchorMonth, day });
            }
            return addDaysYmd(ymd, interval);
        default:
            return null;
    }
}

function isAfterEnd(ymd, recurrence) {
    if (!recurrence || recurrence.ends !== "on_date" || !recurrence.endDate) {
        return false;
    }
    const end = normalizeDateString(recurrence.endDate);
    return Boolean(end) && compareYmd(ymd, end) > 0;
}

function occurrenceKey(ymd, time) {
    return `${ymd}T${time}`;
}

function resolveNextOccurrence({ date, time, timeZone, recurrence, now = new Date() }) {
    const frequency = recurrence && recurrence.frequency ? recurrence.frequency : "none";
    let cursor = date;
    let guard = 0;

    while (guard < 500) {
        if (isAfterEnd(cursor, recurrence)) {
            return null;
        }
        const utc = zonedLocalToUtc(cursor, time, timeZone);
        if (frequency === "none" || utc.getTime() > now.getTime()) {
            return { date: cursor, time, utc, occurrenceKey: occurrenceKey(cursor, time) };
        }
        const next = advanceDate(cursor, recurrence);
        if (!next || next === cursor) {
            return null;
        }
        cursor = next;
        guard += 1;
    }

    return null;
}

function buildReminderSchedule(input, now = new Date()) {
    const date = normalizeDateString(input.date);
    const time = normalizeTimeString(input.time);
    if (!date) {
        throw new ReminderInputError("Choose a valid reminder date.");
    }
    if (!time) {
        throw new ReminderInputError("Choose a valid reminder time.");
    }

    const timeZone = typeof input.timezone === "string" && input.timezone.trim()
        ? input.timezone.trim()
        : "";
    if (!isValidTimeZone(timeZone)) {
        throw new ReminderInputError("A valid timezone is required.");
    }

    const recurrence = sanitizeRecurrence(input.recurrence, input.repeat);
    const start = splitDate(date);
    if (!recurrence.anchorDay) {
        recurrence.anchorDay = start.day;
    }
    if (!recurrence.anchorMonth) {
        recurrence.anchorMonth = start.month;
    }
    if (recurrence.frequency === "monthly" && !recurrence.monthDay) {
        recurrence.monthDay = recurrence.anchorDay;
    }
    if (recurrence.ends === "on_date") {
        const end = normalizeDateString(recurrence.endDate);
        if (!end) {
            throw new ReminderInputError("Choose an end date, or repeat indefinitely.");
        }
        if (compareYmd(end, date) < 0) {
            throw new ReminderInputError("The end date cannot be earlier than the reminder date.");
        }
        recurrence.endDate = dateOnlyUtc(end);
    }

    const earlyOffsetMinutes = input.earlyOffsetMinutes === undefined || input.earlyOffsetMinutes === null
        ? 0
        : Number(input.earlyOffsetMinutes);
    if (!EARLY_OFFSETS.has(earlyOffsetMinutes)) {
        throw new ReminderInputError("Early notification must be none, 1 hour, 1 day, or 2 days before.");
    }

    const next = resolveNextOccurrence({
        date,
        time,
        timeZone,
        recurrence,
        now
    });
    if (!next) {
        throw new ReminderInputError("This reminder would not occur before its end date.");
    }

    return {
        date: dateOnlyUtc(next.date),
        time: next.time,
        timezone: timeZone,
        recurrence,
        repeat: toLegacyRepeat(recurrence),
        nextOccurrence: next.utc,
        occurrenceKey: next.occurrenceKey,
        notificationsEnabled: input.notificationsEnabled !== false,
        earlyOffsetMinutes
    };
}

function storedDateString(value) {
    return normalizeDateString(value);
}

function planCompletion(reminder, now = new Date()) {
    const date = storedDateString(reminder.date);
    const time = normalizeTimeString(reminder.time || "") || "09:00";
    const timeZone = isValidTimeZone(reminder.timezone) ? reminder.timezone : "UTC";
    const recurrence = sanitizeRecurrence(reminder.recurrence, reminder.repeat);
    if (date) {
        const parts = splitDate(date);
        if (!recurrence.anchorDay) recurrence.anchorDay = parts.day;
        if (!recurrence.anchorMonth) recurrence.anchorMonth = parts.month;
    }
    const key = date ? occurrenceKey(date, time) : "";
    const completions = Array.isArray(reminder.completions) ? reminder.completions : [];
    const existing = completions.find((item) => item.occurrenceKey === key);

    if (reminder.completed && (recurrence.frequency === "none" || existing)) {
        return { duplicate: true, awardPoints: false };
    }
    if (existing && existing.pointsAwarded) {
        return { duplicate: true, awardPoints: false };
    }

    const completion = {
        occurrenceKey: key,
        completedAt: now,
        pointsAwarded: true
    };
    const nextCompletions = existing
        ? completions.map((item) => (item.occurrenceKey === key ? completion : item))
        : completions.concat(completion);

    if (recurrence.frequency === "none") {
        return {
            duplicate: false,
            awardPoints: !existing,
            occurrenceKey: key,
            set: {
                completed: true,
                pointsAwarded: true,
                completions: nextCompletions
            }
        };
    }

    const advanced = date ? advanceDate(date, recurrence) : null;
    if (!advanced || isAfterEnd(advanced, recurrence)) {
        return {
            duplicate: false,
            awardPoints: !existing,
            occurrenceKey: key,
            set: {
                completed: true,
                pointsAwarded: true,
                completions: nextCompletions
            }
        };
    }

    const utc = zonedLocalToUtc(advanced, time, timeZone);
    return {
        duplicate: false,
        awardPoints: !existing,
        occurrenceKey: key,
        set: {
            completed: false,
            pointsAwarded: false,
            date: dateOnlyUtc(advanced),
            time,
            nextOccurrence: utc,
            recurrence,
            repeat: toLegacyRepeat(recurrence),
            completions: nextCompletions
        }
    };
}

module.exports = {
    EARLY_OFFSETS,
    ReminderInputError,
    advanceDate,
    buildReminderSchedule,
    fromLegacyRepeat,
    isValidTimeZone,
    occurrenceKey,
    planCompletion,
    resolveNextOccurrence,
    sanitizeRecurrence,
    toLegacyRepeat,
    zonedLocalToUtc
};
