const PRIVACY_POLICY_VERSION = "1.0";

function acceptsCurrentPrivacyPolicy(accepted, version) {
    return accepted === true && version === PRIVACY_POLICY_VERSION;
}

module.exports = {
    PRIVACY_POLICY_VERSION,
    acceptsCurrentPrivacyPolicy
};
