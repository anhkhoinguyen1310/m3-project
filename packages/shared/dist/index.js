/**
 * Shared types for the M3 App
 * Used across Reviewer, Participant frontends and Server
 */
// ============================================================================
// Validation Constants
// ============================================================================
export const VALIDATION_LIMITS = {
    MAX_ITEMS: 8,
    MAX_TOTAL_LENGTH: 300,
    MIN_ITEMS: 1,
};
/**
 * Validates a FollowUpPayload against business rules
 */
export function validateFollowUpPayload(payload) {
    if (!payload.items || !Array.isArray(payload.items)) {
        return { valid: false, error: 'Items must be an array' };
    }
    if (payload.items.length === 0) {
        return { valid: false, error: 'Items list cannot be empty' };
    }
    if (payload.items.length > VALIDATION_LIMITS.MAX_ITEMS) {
        return { valid: false, error: `Maximum ${VALIDATION_LIMITS.MAX_ITEMS} items allowed` };
    }
    const totalLength = payload.items.join('').length;
    if (totalLength > VALIDATION_LIMITS.MAX_TOTAL_LENGTH) {
        return { valid: false, error: `Total length exceeds ${VALIDATION_LIMITS.MAX_TOTAL_LENGTH} characters` };
    }
    return { valid: true };
}
