const Reminder = require("../models/Reminder");
const { findOwnedPet } = require("./petController");
const { addRewardPoints } = require("../utils/rewardService");
const { ReminderInputError, buildReminderSchedule, planCompletion } = require("../utils/recurrence");
const { isValidObjectId, formatReminder, sendServerError } = require("../utils/helpers");

const COMPLETE_REWARD_POINTS = 10;

async function findOwnedReminder(reminderId, userId) {
    if (!isValidObjectId(reminderId)) {
        return { error: { status: 400, message: "Invalid reminder ID" } };
    }

    const reminder = await Reminder.findById(reminderId).populate("pet", "name");

    if (!reminder) {
        return { error: { status: 404, message: "Reminder not found" } };
    }

    if (String(reminder.owner) !== String(userId)) {
        return { error: { status: 403, message: "You do not have access to this reminder" } };
    }

    return { reminder };
}

async function getReminders(req, res) {
    try {
        const reminders = await Reminder.find({ owner: req.user.id })
            .populate("pet", "name")
            .sort({ date: 1, createdAt: -1 });

        return res.status(200).json(reminders.map(formatReminder));
    } catch (error) {
        return sendServerError(res, error);
    }
}

function cleanDescription(value) {
    const text = value === undefined || value === null ? "" : String(value).trim();
    if (text.length > 500) {
        return { error: "Description must be 500 characters or less." };
    }
    return { text };
}

async function createReminder(req, res) {
    try {
        const {
            pet,
            title,
            type,
            description,
            date,
            time,
            repeat,
            recurrence,
            timezone,
            notificationsEnabled,
            earlyOffsetMinutes
        } = req.body;

        if (!title || !String(title).trim()) {
            return res.status(400).json({ message: "Reminder title is required" });
        }

        if (!pet) {
            return res.status(400).json({ message: "A reminder must belong to a pet" });
        }

        const descriptionResult = cleanDescription(description);
        if (descriptionResult.error) {
            return res.status(400).json({ message: descriptionResult.error });
        }

        const petResult = await findOwnedPet(pet, req.user.id);
        if (petResult.error) {
            return res.status(petResult.error.status).json({ message: petResult.error.message });
        }

        const schedule = buildReminderSchedule({
            date,
            time,
            timezone,
            recurrence,
            repeat,
            notificationsEnabled,
            earlyOffsetMinutes
        });
        const reminder = await Reminder.create({
            owner: req.user.id,
            pet: petResult.pet._id,
            title: String(title).trim(),
            type,
            description: descriptionResult.text,
            date: schedule.date,
            time: schedule.time,
            timezone: schedule.timezone,
            repeat: schedule.repeat,
            recurrence: schedule.recurrence,
            nextOccurrence: schedule.nextOccurrence,
            notificationsEnabled: schedule.notificationsEnabled,
            earlyOffsetMinutes: schedule.earlyOffsetMinutes
        });

        const populatedReminder = await reminder.populate("pet", "name");
        return res.status(201).json(formatReminder(populatedReminder));
    } catch (error) {
        if (error instanceof ReminderInputError) {
            return res.status(error.statusCode).json({ message: error.message });
        }

        if (error.name === "ValidationError") {
            const message = Object.values(error.errors)
                .map((item) => item.message)
                .join(", ");
            return res.status(400).json({ message });
        }

        return sendServerError(res, error);
    }
}

async function getReminderById(req, res) {
    try {
        const result = await findOwnedReminder(req.params.id, req.user.id);

        if (result.error) {
            return res.status(result.error.status).json({ message: result.error.message });
        }

        return res.status(200).json(formatReminder(result.reminder));
    } catch (error) {
        return sendServerError(res, error);
    }
}

async function updateReminder(req, res) {
    try {
        const result = await findOwnedReminder(req.params.id, req.user.id);

        if (result.error) {
            return res.status(result.error.status).json({ message: result.error.message });
        }

        const reminder = result.reminder;
        const {
            pet,
            title,
            type,
            description,
            date,
            time,
            repeat,
            recurrence,
            completed,
            timezone,
            notificationsEnabled,
            earlyOffsetMinutes
        } = req.body;

        if (title !== undefined) {
            if (!title || !String(title).trim()) {
                return res.status(400).json({ message: "Reminder title is required" });
            }
            reminder.title = String(title).trim();
        }

        if (pet !== undefined) {
            const petResult = await findOwnedPet(pet, req.user.id);
            if (petResult.error) {
                return res.status(petResult.error.status).json({ message: petResult.error.message });
            }
            reminder.pet = petResult.pet._id;
        }

        if (type !== undefined) reminder.type = type;
        if (description !== undefined) {
            const descriptionResult = cleanDescription(description);
            if (descriptionResult.error) {
                return res.status(400).json({ message: descriptionResult.error });
            }
            reminder.description = descriptionResult.text;
        }
        if (completed !== undefined && recurrence === undefined && date === undefined && time === undefined) {
            reminder.completed = completed;
        }

        const scheduleFieldsChanged = date !== undefined || time !== undefined || timezone !== undefined
            || recurrence !== undefined || repeat !== undefined || earlyOffsetMinutes !== undefined
            || notificationsEnabled !== undefined;
        if (scheduleFieldsChanged) {
            const schedule = buildReminderSchedule({
                date: date !== undefined ? date : reminder.date,
                time: time !== undefined ? time : reminder.time,
                timezone: timezone !== undefined ? timezone : reminder.timezone,
                recurrence: recurrence !== undefined ? recurrence : reminder.recurrence,
                repeat: repeat !== undefined ? repeat : reminder.repeat,
                notificationsEnabled: notificationsEnabled !== undefined
                    ? notificationsEnabled
                    : reminder.notificationsEnabled,
                earlyOffsetMinutes: earlyOffsetMinutes !== undefined
                    ? earlyOffsetMinutes
                    : reminder.earlyOffsetMinutes
            });
            reminder.date = schedule.date;
            reminder.time = schedule.time;
            reminder.timezone = schedule.timezone;
            reminder.recurrence = schedule.recurrence;
            reminder.repeat = schedule.repeat;
            reminder.nextOccurrence = schedule.nextOccurrence;
            reminder.notificationsEnabled = schedule.notificationsEnabled;
            reminder.earlyOffsetMinutes = schedule.earlyOffsetMinutes;
            if (schedule.recurrence.frequency !== "none") {
                reminder.completed = false;
            }
        }

        const updatedReminder = await reminder.save();
        const populatedReminder = await updatedReminder.populate("pet", "name");
        return res.status(200).json(formatReminder(populatedReminder));
    } catch (error) {
        if (error instanceof ReminderInputError) {
            return res.status(error.statusCode).json({ message: error.message });
        }

        if (error.name === "ValidationError") {
            const message = Object.values(error.errors)
                .map((item) => item.message)
                .join(", ");
            return res.status(400).json({ message });
        }

        return sendServerError(res, error);
    }
}

async function deleteReminder(req, res) {
    try {
        const result = await findOwnedReminder(req.params.id, req.user.id);

        if (result.error) {
            return res.status(result.error.status).json({ message: result.error.message });
        }

        await result.reminder.deleteOne();
        return res.status(200).json({ message: "Reminder deleted" });
    } catch (error) {
        return sendServerError(res, error);
    }
}

async function getRemindersByPet(req, res) {
    try {
        const petResult = await findOwnedPet(req.params.petId, req.user.id);

        if (petResult.error) {
            return res.status(petResult.error.status).json({ message: petResult.error.message });
        }

        const reminders = await Reminder.find({
            owner: req.user.id,
            pet: petResult.pet._id
        })
            .populate("pet", "name")
            .sort({ date: 1, createdAt: -1 });

        return res.status(200).json(reminders.map(formatReminder));
    } catch (error) {
        return sendServerError(res, error);
    }
}

async function completeReminder(req, res) {
    try {
        const result = await findOwnedReminder(req.params.id, req.user.id);

        if (result.error) {
            return res.status(result.error.status).json({ message: result.error.message });
        }

        const reminder = result.reminder;
        const plan = planCompletion(reminder.toObject(), new Date());

        if (plan.duplicate) {
            return res.status(200).json(formatReminder(reminder));
        }

        const key = plan.occurrenceKey;
        const claimed = await Reminder.findOneAndUpdate(
            {
                _id: reminder._id,
                owner: req.user.id,
                "completions.occurrenceKey": { $ne: key }
            },
            { $set: plan.set },
            { new: true }
        ).populate("pet", "name");

        if (!claimed) {
            const current = await Reminder.findById(reminder._id).populate("pet", "name");
            return res.status(200).json(formatReminder(current || reminder));
        }

        if (plan.awardPoints) {
            const petName = claimed.pet && claimed.pet.name ? claimed.pet.name : "your pet";
            await addRewardPoints(
                req.user.id,
                COMPLETE_REWARD_POINTS,
                `Completed "${claimed.title}" for ${petName}`
            );
        }

        return res.status(200).json(formatReminder(claimed));
    } catch (error) {
        return sendServerError(res, error);
    }
}

module.exports = {
    getReminders,
    createReminder,
    getReminderById,
    updateReminder,
    deleteReminder,
    getRemindersByPet,
    completeReminder
};
