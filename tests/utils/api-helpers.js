/**
 * API Helper functions for common testing operations
 */

/**
 * Validate response status is successful (2xx)
 */
async function validateSuccessResponse(response) {
  return response.status() >= 200 && response.status() < 300;
}

/**
 * Validate response has required fields
 */
function validateRequiredFields(data, requiredFields) {
  for (const field of requiredFields) {
    if (!(field in data)) {
      throw new Error(`Missing required field: ${field}`);
    }
  }
  return true;
}

/**
 * Validate data type of response
 */
function validateDataType(data, expectedType) {
  const actualType = Array.isArray(data) ? 'array' : typeof data;
  if (actualType !== expectedType) {
    throw new Error(`Expected ${expectedType}, got ${actualType}`);
  }
  return true;
}

/**
 * Extract and return response JSON
 */
async function getResponseJSON(response) {
  try {
    return await response.json();
  } catch (error) {
    throw new Error(`Failed to parse response as JSON: ${error.message}`);
  }
}

/**
 * Validate pagination response
 */
function validatePaginationHeaders(response) {
  const headers = response.headers();
  return {
    total: headers['x-total-count'],
    contentLength: headers['content-length'],
  };
}

module.exports = {
  validateSuccessResponse,
  validateRequiredFields,
  validateDataType,
  getResponseJSON,
  validatePaginationHeaders,
};
