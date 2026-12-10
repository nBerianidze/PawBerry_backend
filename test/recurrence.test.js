const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
    ReminderInputError,
    advanceDate,
    buildReminderSchedule,
    planCompletion,
    zonedLocalToUtc
} = require("../utils/recurrence");

function ymd(date) {
    return date.toISOString().slice(0, 10);
}

describe("recurring dates", () => {
    it("keeps the same local time across a daylight-saving change", () => {
        const before = zonedLocalToUtc("2026-03-07", "08:00", "America/New_York");
        const after = zonedLocalToUtc("2026-03-09", "08:00", "America/New_York");
        assert.equal(before.toISOString(), "2026-03-07T13:00:00.000Z");
        assert.equal(after.toISOString(), "2026-03-09T12:00:00.000Z");
    });

    it("clamps month-end dates and returns to the original day", () => {
        const february = advanceDate("2026-01-31", {
            frequency: "monthly",
            interval: 1,
            anchorDay: 31
        });
        const march = advanceDate(february, {
            frequency: "monthly",
            interval: 1,
            anchorDay: 31
        });
        assert.equal(february, "2026-02-28");
        assert.equal(march, "2026-03-31");
    });

    it("uses February 29 only in leap years", () => {
        const rule = { frequency: "yearly", interval: 1, anchorMonth: 2, anchorDay: 29 };
        assert.equal(advanceDate("2024-02-29", rule), "2025-02-28");
        assert.equal(advanceDate("2027-02-28", rule), "2028-02-29");
    });

    it("advances daily, weekly, and yearly schedules", () => {
        assert.equal(advanceDate("2026-05-01", { frequency: "daily", interval: 1 }), "2026-05-02");
        assert.equal(advanceDate("2026-05-03", { frequency: "weekly", interval: 1 }), "2026-05-10");
        assert.equal(
            advanceDate("2026-05-03", { frequency: "yearly", interval: 1, anchorMonth: 5, anchorDay: 3 }),
            "2027-05-03"
        );
    });
});

describe("reminder schedule validation", () => {
    it("stores the next future daily occurrence in UTC", () => {
        const schedule = buildReminderSchedule({
            date: "2026-03-07",
            time: "08:00",
            timezone: "America/New_York",
            recurrence: { frequency: "daily", interval: 1, unit: "day" },
            notificationsEnabled: true,
            earlyOffsetMinutes: 60
        }, new Date("2026-03-07T12:00:00.000Z"));

        assert.equal(ymd(schedule.date), "2026-03-07");
        assert.equal(schedule.time, "08:00");
        assert.equal(schedule.nextOccurrence.toISOString(), "2026-03-07T13:00:00.000Z");
        assert.equal(schedule.earlyOffsetMinutes, 60);
        assert.equal(schedule.recurrence.anchorDay, 7);
    });

    it("rejects an early offset that is not one of the supported choices", () => {
        assert.throws(
            () => buildReminderSchedule({
                date: "2026-05-01",
                time: "08:00",
                timezone: "UTC",
                recurrence: { frequency: "none" },
                earlyOffsetMinutes: 15
            }),
            (error) => error instanceof ReminderInputError
        );
    });
});

describe("completion", () => {
    it("completes one occurrence of a daily reminder and keeps the series active", () => {
        const plan = planCompletion({
            date: "2026-05-01T00:00:00.000Z",
            time: "08:00",
            timezone: "UTC",
            completed: false,
            recurrence: { frequency: "daily", interval: 1, unit: "day", anchorDay: 1, anchorMonth: 5 },
            completions: []
        }, new Date("2026-05-01T08:05:00.000Z"));

        assert.equal(plan.duplicate, false);
        assert.equal(plan.awardPoints, true);
        assert.equal(plan.set.completed, false);
        assert.equal(ymd(plan.set.date), "2026-05-02");
        assert.equal(plan.set.completions.length, 1);
        assert.equal(plan.set.completions[0].occurrenceKey, "2026-05-01T08:00");
    });

    it("does not award points twice for the same occurrence", () => {
        const plan = planCompletion({
            date: "2026-05-01T00:00:00.000Z",
            time: "08:00",
            timezone: "UTC",
            completed: false,
            recurrence: { frequency: "daily", interval: 1, anchorDay: 1 },
            completions: [{ occurrenceKey: "2026-05-01T08:00", pointsAwarded: true }]
        });

        assert.equal(plan.duplicate, true);
        assert.equal(plan.awardPoints, false);
    });

    it("marks a one-time reminder completed exactly once", () => {
        const first = planCompletion({
            date: "2026-05-01T00:00:00.000Z",
            time: "08:00",
            timezone: "UTC",
            completed: false,
            recurrence: { frequency: "none", interval: 1 },
            completions: []
        });
        assert.equal(first.set.completed, true);
        assert.equal(first.awardPoints, true);

        const second = planCompletion({
            date: "2026-05-01T00:00:00.000Z",
            time: "08:00",
            timezone: "UTC",
            completed: true,
            pointsAwarded: true,
            recurrence: { frequency: "none", interval: 1 },
            completions: first.set.completions
        });
        assert.equal(second.duplicate, true);
        assert.equal(second.awardPoints, false);
    });
});
