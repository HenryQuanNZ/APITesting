const { test: base } = require('@playwright/test');

/**
 * Custom fixture that provides API request context
 * Extends the base test with an api object
 */
exports.test = base.extend({
  api: async ({ request }, use) => {
    // This fixture provides the request context for API testing
    // request is built-in from Playwright and handles HTTP requests
    await use(request);
  },
});

exports.expect = base.expect;
