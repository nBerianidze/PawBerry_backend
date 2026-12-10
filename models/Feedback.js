const mongoose = require("mongoose");

const FEEDBACK_CATEGORIES = [
    "Bug or Error",
    "Technical Issue",
    "Notification Problem",
    "Feature Suggestion",
    "Other"
];

const FEEDBACK_STATUSES = ["Pending", "Reviewed", "Resolved"];

const feedbackSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "A feedback report must belong to a user"],
            index: true
        },
        category: {
            type: String,
            required: [true, "Category is required"],
            enum: FEEDBACK_CATEGORIES
        },
        subject: {
            type: String,
            required: [true, "Subject is required"],
            trim: true,
            maxlength: [120, "Subject must be 120 characters or fewer"]
        },
        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true,
            maxlength: [2000, "Description must be 2000 characters or fewer"]
        },
        status: {
            type: String,
            enum: FEEDBACK_STATUSES,
            default: "Pending"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);
module.exports.FEEDBACK_CATEGORIES = FEEDBACK_CATEGORIES;
module.exports.FEEDBACK_STATUSES = FEEDBACK_STATUSES;
