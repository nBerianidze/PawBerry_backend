const Feedback = require("../models/Feedback");
const { FEEDBACK_CATEGORIES } = Feedback;
const { sendServerError } = require("../utils/helpers");

const SUCCESS_MESSAGE = "Thank you for your feedback! We appreciate your help in improving PawBerry.";

function cleanText(value) {
    return typeof value === "string" ? value.trim() : "";
}

async function createFeedback(req, res) {
    try {
        if (!req.user || !req.user._id) {
            return res.status(401).json({
                message: "No token provided. Please log in."
            });
        }

        const category = cleanText(req.body.category);
        const subject = cleanText(req.body.subject);
        const description = cleanText(req.body.description);

        if (!category || !subject || !description) {
            return res.status(400).json({
                message: "Category, subject, and description are required."
            });
        }

        if (!FEEDBACK_CATEGORIES.includes(category)) {
            return res.status(400).json({
                message: "Choose a feedback category."
            });
        }

        if (subject.length > 120) {
            return res.status(400).json({
                message: "Subject must be 120 characters or fewer."
            });
        }

        if (description.length > 2000) {
            return res.status(400).json({
                message: "Description must be 2000 characters or fewer."
            });
        }

        const feedback = await Feedback.create({
            user: req.user._id,
            category,
            subject,
            description,
            status: "Pending"
        });

        return res.status(201).json({
            message: SUCCESS_MESSAGE,
            feedback: {
                id: feedback._id,
                category: feedback.category,
                subject: feedback.subject,
                description: feedback.description,
                status: feedback.status,
                createdAt: feedback.createdAt
            }
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            const message = Object.values(error.errors)
                .map((item) => item.message)
                .join(", ");
            return res.status(400).json({ message });
        }

        return sendServerError(res, error);
    }
}

module.exports = {
    createFeedback,
    SUCCESS_MESSAGE
};
