const { test, expect } = require('@playwright/test');
const {
  validateSuccessResponse,
  validateRequiredFields,
  getResponseJSON
} = require('./utils/api-helpers');

test.describe('JSONPlaceholder Users API Tests', () => {
  const BASE_URL = 'https://jsonplaceholder.typicode.com';
  const USERS_ENDPOINT = '/users';

  // GET - Retrieve all users
  test('GET /users - should return all users', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${USERS_ENDPOINT}`);

    expect(response.status()).toBe(200);
    const users = await getResponseJSON(response);

    expect(Array.isArray(users)).toBeTruthy();
    expect(users.length).toBeGreaterThan(0);
  });

  // GET - Retrieve user by ID
  test('GET /users/:id - should return specific user', async ({ request }) => {
    const userId = 1;
    const response = await request.get(`${BASE_URL}${USERS_ENDPOINT}/${userId}`);

    expect(response.status()).toBe(200);
    const user = await getResponseJSON(response);

    // Validate required user fields
    validateRequiredFields(user, ['id', 'name', 'email', 'username']);
    expect(user.id).toBe(userId);
    expect(user.name).toBeTruthy();
    expect(user.email).toContain('@');
  });

  // GET - Multiple users with query parameters
  test('GET /users?name=:name - should filter users by name', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${USERS_ENDPOINT}?name=Leanne Graham`);

    expect(response.status()).toBe(200);
    const users = await getResponseJSON(response);

    // JSONPlaceholder may have limited filtering, but we can validate the response
    expect(Array.isArray(users)).toBeTruthy();
  });

  // POST - Create new user
  test('POST /users - should create a new user', async ({ request }) => {
    const newUser = {
      name: 'Test User',
      email: 'test@example.com',
      username: 'testuser',
      phone: '123-456-7890',
      website: 'https://example.com',
    };

    const response = await request.post(`${BASE_URL}${USERS_ENDPOINT}`, {
      data: newUser,
    });

    expect(response.status()).toBe(201);
    const createdUser = await getResponseJSON(response);

    // Validate response contains our data
    expect(createdUser.name).toBe(newUser.name);
    expect(createdUser.email).toBe(newUser.email);
    expect(createdUser.id).toBeTruthy(); // Server assigns ID
  });

  // PUT - Update entire user
  test('PUT /users/:id - should completely update user', async ({ request }) => {
    const userId = 1;
    const updatedUser = {
      id: userId,
      name: 'Updated User',
      email: 'updated@example.com',
      username: 'updateduser',
      phone: '999-999-9999',
      website: 'https://updated.com',
    };

    const response = await request.put(
      `${BASE_URL}${USERS_ENDPOINT}/${userId}`,
      { data: updatedUser }
    );

    expect(response.status()).toBe(200);
    const result = await getResponseJSON(response);

    expect(result.name).toBe(updatedUser.name);
    expect(result.email).toBe(updatedUser.email);
  });

  // PATCH - Partially update user
  test('PATCH /users/:id - should partially update user', async ({ request }) => {
    const userId = 2;
    const partialUpdate = {
      email: 'newemail@example.com',
    };

    const response = await request.patch(
      `${BASE_URL}${USERS_ENDPOINT}/${userId}`,
      { data: partialUpdate }
    );

    expect(response.status()).toBe(200);
    const result = await getResponseJSON(response);

    expect(result.email).toBe(partialUpdate.email);
    // Original fields should still exist
    expect(result.id).toBe(userId);
    expect(result.username).toBeTruthy();
  });

  // DELETE - Remove user
  test('DELETE /users/:id - should delete user', async ({ request }) => {
    const userId = 1;
    const response = await request.delete(`${BASE_URL}${USERS_ENDPOINT}/${userId}`);

    expect(response.status()).toBe(200);
    const result = await getResponseJSON(response);

    // JSONPlaceholder returns empty object on delete
    expect(typeof result).toBe('object');
  });

  // GET - Non-existent user (404)
  test('GET /users/:id - should return 404 for non-existent user', async ({ request }) => {
    const userId = 99999;
    const response = await request.get(`${BASE_URL}${USERS_ENDPOINT}/${userId}`);

    expect(response.status()).toBe(404);
  });

  // POST - Invalid user data validation
  test('POST /users - should handle missing required fields', async ({ request }) => {
    const invalidUser = {
      name: 'Incomplete User',
      // Missing email, username, etc.
    };

    const response = await request.post(`${BASE_URL}${USERS_ENDPOINT}`, {
      data: invalidUser,
    });

    // JSONPlaceholder is lenient, but in real APIs this would fail
    expect(response.status()).toBeLessThan(500);
  });

  // Response headers validation
  test('Response headers should be correct', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${USERS_ENDPOINT}`);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
  });

  // Performance test - Response time
  test('GET /users - should respond within acceptable time', async ({ request }) => {
    const startTime = Date.now();
    const response = await request.get(`${BASE_URL}${USERS_ENDPOINT}`);
    const endTime = Date.now();
    const responseTime = endTime - startTime;

    expect(response.status()).toBe(200);
    expect(responseTime).toBeLessThan(5000); // Should respond within 5 seconds
  });
});
