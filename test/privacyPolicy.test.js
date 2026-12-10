const { after, before, beforeEach, describe, it } = require("node:test");
const assert = require("node:assert/strict");
const dns = require("node:dns");

if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = "test-only-secret";
}

const User = require("../models/User");
const { register } = require("../controllers/authController");
const { PRIVACY_POLICY_VERSION } = require("../utils/privacyPolicy");

const originalResolveMx = dns.promises.resolveMx;
const originalFindOne = User.findOne;
const originalCreate = User.create;

const created = [];

function validBody(overrides = {}) {
    return {
        firstName: "Ada",
        lastName: "Lovelace",
        username: "ada",
        email: "ada@example.com",
        phone: "555",
        dateOfBirth: "2000-01-01",
        password: "secret1",
        acceptedPrivacyPolicy: true,
        privacyPolicyVersion: PRIVACY_POLICY_VERSION,
        ...overrides
    };
}

function invoke(body) {
    return new Promise((resolve, reject) => {
        const response = {
            statusCode: 200,
            status(code) {
                this.statusCode = code;
                return this;
            },
            json(payload) {
                resolve({ status: this.statusCode, body: payload });
            }
        };
        Promise.resolve(register({ body }, response)).catch(reject);
    });
}

describe("privacy policy acceptance", { concurrency: 1 }, () => {
    before(() => {
        dns.promises.resolveMx = async () => [{ exchange: "mail.example.com", priority: 10 }];
        User.findOne = async () => null;
        User.create = async (doc) => {
            created.push(doc);
            return {
                _id: "user-id",
                username: doc.username,
                firstName: doc.firstName
            };
        };
    });

    beforeEach(() => {
        created.length = 0;
    });

    after(() => {
        dns.promises.resolveMx = originalResolveMx;
        User.findOne = originalFindOne;
        User.create = originalCreate;
    });

    it("stores the acceptance time and policy version when registration is accepted", async () => {
        const beforeCreate = Date.now();
        const response = await invoke(validBody());
        const afterCreate = Date.now();

        assert.equal(response.status, 201);
        assert.equal(created.length, 1);
        assert.equal(created[0].privacyPolicyVersion, PRIVACY_POLICY_VERSION);
        assert.ok(created[0].privacyPolicyAcceptedAt instanceof Date);
        assert.ok(created[0].privacyPolicyAcceptedAt.getTime() >= beforeCreate);
        assert.ok(created[0].privacyPolicyAcceptedAt.getTime() <= afterCreate);
    });

    it("rejects registration when the policy was not accepted", async () => {
        const response = await invoke(validBody({ acceptedPrivacyPolicy: false }));

        assert.equal(response.status, 400);
        assert.equal(response.body.field, "privacyPolicy");
        assert.equal(created.length, 0);
    });

    it("rejects registration when acceptance is missing", async () => {
        const body = validBody();
        delete body.acceptedPrivacyPolicy;
        const response = await invoke(body);

        assert.equal(response.status, 400);
        assert.equal(response.body.code, "privacy_policy_required");
        assert.equal(created.length, 0);
    });

    it("rejects registration for a different policy version", async () => {
        const response = await invoke(validBody({ privacyPolicyVersion: "0.9" }));

        assert.equal(response.status, 400);
        assert.equal(created.length, 0);
    });
});
