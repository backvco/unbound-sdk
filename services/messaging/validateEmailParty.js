/**
 * Pre-validation for email "party" fields (`from`, `to`, `cc`, `bcc`, `replyTo`).
 *
 * Accepts the same forms the API accepts (plan §5 "API and SDK contract"):
 *   - a bare address string: "cameron@unbound.cx"
 *   - a "Name <addr>" string: "Cameron Weeks <cameron@unbound.cx>"
 *   - an object: { email, name } or { address, name } (nodemailer style)
 *   - (for to/cc/bcc, and replyTo) an array of any of the above, singly or mixed
 *
 * This module only checks shape/type so bad input fails fast with a clear
 * message; it never parses or normalizes the value. The authoritative parse
 * (what actually becomes the From/To header) happens server-side. Values
 * are forwarded to the API exactly as given.
 *
 * Kept separate from `BaseSDK.validateParams` (base.js) so that shared
 * method does not need to learn a new type for every other SDK caller.
 */

function isPartyObject(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    (typeof value.email === 'string' || typeof value.address === 'string')
  );
}

function isPartyForm(value) {
  return typeof value === 'string' || isPartyObject(value);
}

function describeForm(allowArray) {
  return `a string, { email, name } object${allowArray ? ', or an array of either' : ''}`;
}

/**
 * @param {*} value - The field value as given by the caller.
 * @param {string} fieldName - Used only in thrown error messages.
 * @param {Object} [opts]
 * @param {boolean} [opts.required=false]
 * @param {boolean} [opts.allowArray=false] - Accept an array of party forms.
 * @throws {Error} When the value is missing-and-required, or does not match
 *   one of the accepted forms.
 */
export function validateEmailParty(value, fieldName, opts = {}) {
  const { required = false, allowArray = false } = opts;

  if (value === undefined || value === null) {
    if (required) {
      throw new Error(`Missing required parameter ${fieldName}`);
    }
    return;
  }

  if (Array.isArray(value)) {
    if (!allowArray) {
      throw new Error(
        `Invalid type for parameter ${fieldName}: expected ${describeForm(false)}, got array`,
      );
    }
    if (required && value.length === 0) {
      throw new Error(`Missing required parameter ${fieldName}`);
    }
    value.forEach((item, index) => {
      if (!isPartyForm(item)) {
        throw new Error(
          `Invalid type for parameter ${fieldName}[${index}]: expected a string or { email, name } object`,
        );
      }
    });
    return;
  }

  if (!isPartyForm(value)) {
    throw new Error(
      `Invalid type for parameter ${fieldName}: expected ${describeForm(allowArray)}`,
    );
  }
}
