const { after, before, beforeEach, describe, it } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");
const jwt = require("jsonwebtoken");

if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = "test-only-secret";
}

const User = require("../models/User");
const Feedback = require("../models/Feedback");
const { protect } = require("../middleware/authMiddleware");
const { createFeedback, SUCCESS_MESSAGE } = require("../controllers/feedbackController");

const originalFindById = User.findById;
const originalCreate = Feedback.create;

const created = [];

function app() {
    const serverApp = express();
    serverApp.use(express.json());
    serverApp.post("/api/feedback", protect, createFeedback);
    return serverApp;
}

function request(server, { token, body }) {
    const payload = JSON.stringify(body ?? {});
    return new Promise((resolve, reject) => {
        const { port } = server.address();
        const req = http.request({
            hostname: "127.0.0.1",
            port,
            path: "/api/feedback",
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Content-Length": Buffer.byteLength(payload),
                ...(token ? { Authorization: `Bearer ${token}` } : {})
            }
        }, (res) => {
            let raw = "";
            res.on("data", (chunk) => {
                raw += chunk;
            });
            res.on("end", () => {
                resolve({
                    status: res.statusCode,
                    body: raw ? JSON.parse(raw) : {}
                });
            });
        });
        req.on("error", reject);
        req.end(payload);
    });
}

describe("feedback reports", { concurrency: 1 }, () => {
    let server;

    before(() => {
        User.findById = () => ({
            select: async () => ({ _id: "user-ada", username: "ada" })
        });
        Feedback.create = async (doc) => {
            created.push(doc);
            return {
                _id: "feedback-1",
                ...doc,
                createdAt: new Date("2026-12-01T18:00:00.000Z")
            };
        };
        server = app().listen(0);
    });

    beforeEach(() => {
        created.length = 0;
    });

    after(() => {
        User.findById = originalFindById;
        Feedback.create = originalCreate;
        server.close();
    });

    it("stores a report for the authenticated user", async () => {
        const token = jwt.sign({ id: "user-ada" }, process.env.JWT_SECRET);
        const response = await request(server, {
            token,
            body: {
                category: "Bug or Error",
                subject: "  Reminder did not save  ",
                description: "  The save button stayed busy.  ",
                user: "someone-else",
                status: "Resolved"
            }
        });

        assert.equal(response.status, 201);
        assert.equal(response.body.message, SUCCESS_MESSAGE);
        assert.equal(response.body.feedback.status, "Pending");
        assert.equal(created.length, 1);
        assert.equal(created[0].user, "user-ada");
        assert.equal(created[0].subject, "Reminder did not save");
        assert.equal(created[0].description, "The save button stayed busy.");
        assert.equal(created[0].status, "Pending");
        assert.notEqual(created[0].user, "someone-else");
    });

    it("rejects empty and whitespace-only reports", async () => {
        const token = jwt.sign({ id: "user-ada" }, process.env.JWT_SECRET);
        const response = await request(server, {
            token,
            body: {
                category: "Other",
                subject: "   ",
                description: "\n"
            }
        });

        assert.equal(response.status, 400);
        assert.equal(created.length, 0);
    });

    it("rejects an unknown category", async () => {
        const token = jwt.sign({ id: "user-ada" }, process.env.JWT_SECRET);
        const response = await request(server, {
            token,
            body: {
                category: "Complaint",
                subject: "Hello",
                description: "Details"
            }
        });

        assert.equal(response.status, 400);
        assert.equal(created.length, 0);
    });

    it("rejects a report with no token", async () => {
        const response = await request(server, {
            token: "",
            body: {
                category: "Other",
                subject: "Hello",
                description: "Details"
            }
        });

        assert.equal(response.status, 401);
        assert.equal(created.length, 0);
    });

    it("rejects a report with an invalid token", async () => {
        const response = await request(server, {
            token: "not-a-token",
            body: {
                category: "Other",
                subject: "Hello",
                description: "Details"
            }
        });

        assert.equal(response.status, 401);
        assert.equal(created.length, 0);
    });
});
