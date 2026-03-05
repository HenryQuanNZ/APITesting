const { test, expect } = require('@playwright/test');
const {
  validateRequiredFields,
  getResponseJSON
} = require('./utils/api-helpers');

test.describe('JSONPlaceholder Comments API Tests', () => {
  const BASE_URL = 'https://jsonplaceholder.typicode.com';
  const COMMENTS_ENDPOINT = '/comments';

  // GET - All comments
  test('GET /comments - should return all comments', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${COMMENTS_ENDPOINT}`);

    expect(response.status()).toBe(200);
    const comments = await getResponseJSON(response);

    expect(Array.isArray(comments)).toBeTruthy();
    expect(comments.length).toBeGreaterThan(0);

    // Validate structure
    const firstComment = comments[0];
    validateRequiredFields(firstComment, ['postId', 'id', 'name', 'email', 'body']);
  });

  // GET - Comments by postId
  test('GET /comments?postId=:id - should filter comments by postId', async ({ request }) => {
    const postId = 1;
    const response = await request.get(`${BASE_URL}${COMMENTS_ENDPOINT}?postId=${postId}`);

    expect(response.status()).toBe(200);
    const comments = await getResponseJSON(response);

    expect(Array.isArray(comments)).toBeTruthy();
    comments.forEach(comment => {
      expect(comment.postId).toBe(postId);
    });
  });

  // GET - Comments by email
  test('GET /comments?email=:email - should filter comments by email', async ({ request }) => {
    const email = 'Eliseo@gardner.biz';
    const response = await request.get(`${BASE_URL}${COMMENTS_ENDPOINT}?email=${email}`);

    expect(response.status()).toBe(200);
    const comments = await getResponseJSON(response);

    expect(Array.isArray(comments)).toBeTruthy();
    if (comments.length > 0) {
      comments.forEach(comment => {
        expect(comment.email).toBe(email);
      });
    }
  });

  // GET - Specific comment by ID
  test('GET /comments/:id - should return specific comment', async ({ request }) => {
    const commentId = 1;
    const response = await request.get(`${BASE_URL}${COMMENTS_ENDPOINT}/${commentId}`);

    expect(response.status()).toBe(200);
    const comment = await getResponseJSON(response);

    expect(comment.id).toBe(commentId);
    expect(comment.postId).toBeTruthy();
    expect(comment.name).toBeTruthy();
    expect(comment.email).toBeTruthy();
    expect(comment.body).toBeTruthy();
  });

  // POST - Create new comment
  test('POST /comments - should create new comment', async ({ request }) => {
    const newComment = {
      postId: 1,
      name: 'Test Comment Name',
      email: 'test.comment@example.com',
      body: 'This is a test comment body with detailed content.',
    };

    const response = await request.post(`${BASE_URL}${COMMENTS_ENDPOINT}`, {
      data: newComment,
    });

    expect(response.status()).toBe(201);
    const createdComment = await getResponseJSON(response);

    expect(createdComment.postId).toBe(newComment.postId);
    expect(createdComment.name).toBe(newComment.name);
    expect(createdComment.email).toBe(newComment.email);
    expect(createdComment.body).toBe(newComment.body);
    expect(createdComment.id).toBeTruthy();
  });

  // PUT - Update comment completely
  test('PUT /comments/:id - should update comment completely', async ({ request }) => {
    const commentId = 1;
    const updatedComment = {
      postId: 1,
      id: commentId,
      name: 'Updated Comment Name',
      email: 'updated@example.com',
      body: 'This is the updated comment body.',
    };

    const response = await request.put(
      `${BASE_URL}${COMMENTS_ENDPOINT}/${commentId}`,
      { data: updatedComment }
    );

    expect(response.status()).toBe(200);
    const result = await getResponseJSON(response);

    expect(result.name).toBe(updatedComment.name);
    expect(result.email).toBe(updatedComment.email);
    expect(result.body).toBe(updatedComment.body);
  });

  // PATCH - Partial update of comment
  test('PATCH /comments/:id - should partially update comment', async ({ request }) => {
    const commentId = 2;
    const partialUpdate = {
      name: 'Partially Updated Name',
    };

    const response = await request.patch(
      `${BASE_URL}${COMMENTS_ENDPOINT}/${commentId}`,
      { data: partialUpdate }
    );

    expect(response.status()).toBe(200);
    const result = await getResponseJSON(response);

    expect(result.name).toBe(partialUpdate.name);
    expect(result.id).toBe(commentId);
    expect(result.postId).toBeTruthy(); // Original field preserved
  });

  // DELETE - Remove comment
  test('DELETE /comments/:id - should delete comment', async ({ request }) => {
    const commentId = 1;
    const response = await request.delete(`${BASE_URL}${COMMENTS_ENDPOINT}/${commentId}`);

    expect(response.status()).toBe(200);
  });

  // GET - Non-existent comment
  test('GET /comments/:id - should return 404 for non-existent comment', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${COMMENTS_ENDPOINT}/99999`);

    expect(response.status()).toBe(404);
  });

  // Multiple filter parameters
  test('GET /comments - should support multiple filter parameters', async ({ request }) => {
    const postId = 1;
    const response = await request.get(`${BASE_URL}${COMMENTS_ENDPOINT}?postId=${postId}&_limit=5`);

    expect(response.status()).toBe(200);
    const comments = await getResponseJSON(response);

    expect(Array.isArray(comments)).toBeTruthy();
    expect(comments.length).toBeLessThanOrEqual(5);
    comments.forEach(comment => {
      expect(comment.postId).toBe(postId);
    });
  });

  // Email format validation
  test('Comment email should have valid format', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${COMMENTS_ENDPOINT}?_limit=10`);

    expect(response.status()).toBe(200);
    const comments = await getResponseJSON(response);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    comments.forEach(comment => {
      expect(comment.email).toMatch(emailRegex);
    });
  });

  // Response type validation
  test('All comment fields should have correct data types', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${COMMENTS_ENDPOINT}?_limit=5`);

    expect(response.status()).toBe(200);
    const comments = await getResponseJSON(response);

    comments.forEach(comment => {
      expect(typeof comment.postId).toBe('number');
      expect(typeof comment.id).toBe('number');
      expect(typeof comment.name).toBe('string');
      expect(typeof comment.email).toBe('string');
      expect(typeof comment.body).toBe('string');
    });
  });

  // POST - Invalid data should still be accepted by JSONPlaceholder
  test('POST /comments - should handle various input types', async ({ request }) => {
    const commentWithNumbers = {
      postId: 1,
      name: 'Comment #123',
      email: 'test+number@example.com',
      body: 'Body with numbers: 12345',
    };

    const response = await request.post(`${BASE_URL}${COMMENTS_ENDPOINT}`, {
      data: commentWithNumbers,
    });

    expect(response.status()).toBe(201);
    const result = await getResponseJSON(response);
    expect(result.id).toBeTruthy();
  });

  // Response header validation
  test('Response headers should contain correct metadata', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${COMMENTS_ENDPOINT}?_limit=10`);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
  });

  // Performance - Response time should be reasonable
  test('GET /comments - should respond within acceptable time', async ({ request }) => {
    const startTime = Date.now();
    const response = await request.get(`${BASE_URL}${COMMENTS_ENDPOINT}?_limit=50`);
    const endTime = Date.now();
    const responseTime = endTime - startTime;

    expect(response.status()).toBe(200);
    expect(responseTime).toBeLessThan(5000);
  });
});
