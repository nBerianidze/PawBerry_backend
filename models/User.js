
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { isAcceptableEmailFormat } = require("../utils/emailValidation");

const userSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: [true, "First name is required"],
            trim: true
        },
        lastName: {
            type: String,
            required: [true, "Last name is required"],
            trim: true
        },
        username: {
            type: String,
            required: [true, "Username is required"],
            unique: true,
            trim: true,
            lowercase: true
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            trim: true,
            lowercase: true,
            validate: {
                validator: function isEmailFormat(value) {
                    return isAcceptableEmailFormat(value);
                },
                message: "Enter a valid email address, like name@example.com."
            }
        },
        phone: {
            type: String,
            trim: true,
            default: ""
        },
        dateOfBirth: {
            type: Date
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [6, "Password must be at least 6 characters"]
        },
        privacyPolicyAcceptedAt: {
            type: Date,
            default: null
        },
        privacyPolicyVersion: {
            type: String,
            trim: true,
            default: ""
        }
    },
    { timestamps: true }
);

// Hash the password before saving a new user or when the password changes
userSchema.pre("save", async function hashPassword() {
    if (!this.isModified("password")) {
        return;
    }

    const saltRounds = 10;
    this.password = await bcrypt.hash(this.password, saltRounds);
});

userSchema.methods.matchPassword = async function matchPassword(enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
