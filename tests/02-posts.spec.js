const { test, expect } = require('@playwright/test');
const {
  validateRequiredFields,
  getResponseJSON
} = require('./utils/api-helpers');

test.describe('JSONPlaceholder Posts API Tests', () => {
  const BASE_URL = 'https://jsonplaceholder.typicode.com';
  const POSTS_ENDPOINT = '/posts';

  // GET - Retrieve all posts
  test('GET /posts - should return all posts', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${POSTS_ENDPOINT}`);

    expect(response.status()).toBe(200);
    const posts = await getResponseJSON(response);

    expect(Array.isArray(posts)).toBeTruthy();
    expect(posts.length).toBeGreaterThan(0);

    // Validate structure of first post
    const firstPost = posts[0];
    validateRequiredFields(firstPost, ['userId', 'id', 'title', 'body']);
  });

  // GET - Filter posts by userId
  test('GET /posts?userId=:id - should return posts filtered by userId', async ({ request }) => {
    const userId = 1;
    const response = await request.get(`${BASE_URL}${POSTS_ENDPOINT}?userId=${userId}`);

    expect(response.status()).toBe(200);
    const posts = await getResponseJSON(response);

    expect(Array.isArray(posts)).toBeTruthy();
    if (posts.length > 0) {
      posts.forEach(post => {
        expect(post.userId).toBe(userId);
      });
    }
  });

  // GET - Specific post by ID
  test('GET /posts/:id - should return specific post', async ({ request }) => {
    const postId = 1;
    const response = await request.get(`${BASE_URL}${POSTS_ENDPOINT}/${postId}`);

    expect(response.status()).toBe(200);
    const post = await getResponseJSON(response);

    expect(post.id).toBe(postId);
    expect(post.title).toBeTruthy();
    expect(post.body).toBeTruthy();
  });

  // GET - Posts with pagination parameters
  test('GET /posts - should support query parameters', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${POSTS_ENDPOINT}?_limit=10&_page=1`);

    expect(response.status()).toBe(200);
    const posts = await getResponseJSON(response);

    expect(Array.isArray(posts)).toBeTruthy();
    expect(posts.length).toBeLessThanOrEqual(10);
  });

  // POST - Create new post
  test('POST /posts - should create new post', async ({ request }) => {
    const newPost = {
      userId: 1,
      title: 'Test Post Title',
      body: 'This is a test post body with some content.',
    };

    const response = await request.post(`${BASE_URL}${POSTS_ENDPOINT}`, {
      data: newPost,
    });

    expect(response.status()).toBe(201);
    const createdPost = await getResponseJSON(response);

    expect(createdPost.title).toBe(newPost.title);
    expect(createdPost.body).toBe(newPost.body);
    expect(createdPost.userId).toBe(newPost.userId);
    expect(createdPost.id).toBeTruthy();
  });

  // PUT - Update entire post
  test('PUT /posts/:id - should update post completely', async ({ request }) => {
    const postId = 1;
    const updatedPost = {
      userId: 1,
      id: postId,
      title: 'Updated Title',
      body: 'This is the updated body of the post.',
    };

    const response = await request.put(
      `${BASE_URL}${POSTS_ENDPOINT}/${postId}`,
      { data: updatedPost }
    );

    expect(response.status()).toBe(200);
    const result = await getResponseJSON(response);

    expect(result.title).toBe(updatedPost.title);
    expect(result.body).toBe(updatedPost.body);
  });

  // PATCH - Partial update of post
  test('PATCH /posts/:id - should partially update post', async ({ request }) => {
    const postId = 2;
    const partialUpdate = {
      title: 'Partially Updated Title',
    };

    const response = await request.patch(
      `${BASE_URL}${POSTS_ENDPOINT}/${postId}`,
      { data: partialUpdate }
    );

    expect(response.status()).toBe(200);
    const result = await getResponseJSON(response);

    expect(result.title).toBe(partialUpdate.title);
    expect(result.id).toBe(postId);
  });

  // DELETE - Remove post
  test('DELETE /posts/:id - should delete post', async ({ request }) => {
    const postId = 1;
    const response = await request.delete(`${BASE_URL}${POSTS_ENDPOINT}/${postId}`);

    expect(response.status()).toBe(200);
  });

  // GET - Non-existent post
  test('GET /posts/:id - should return 404 for non-existent post', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${POSTS_ENDPOINT}/99999`);

    expect(response.status()).toBe(404);
  });

  // Nested route - GET comments for a post
  test('GET /posts/:id/comments - should return comments for specific post', async ({ request }) => {
    const postId = 1;
    const response = await request.get(`${BASE_URL}${POSTS_ENDPOINT}/${postId}/comments`);

    expect(response.status()).toBe(200);
    const comments = await getResponseJSON(response);

    expect(Array.isArray(comments)).toBeTruthy();
    if (comments.length > 0) {
      comments.forEach(comment => {
        expect(comment.postId).toBe(postId);
        validateRequiredFields(comment, ['postId', 'id', 'name', 'email', 'body']);
      });
    }
  });

  // Data validation - Title and body length
  test('POST /posts - should validate post data format', async ({ request }) => {
    const post = {
      userId: 1,
      title: 'A'.repeat(100), // Long title
      body: 'B'.repeat(500),  // Long body
    };

    const response = await request.post(`${BASE_URL}${POSTS_ENDPOINT}`, {
      data: post,
    });

    // JSONPlaceholder accepts it, but demonstrates validation testing
    expect(response.status()).toBeLessThan(500);
    const createdPost = await getResponseJSON(response);
    expect(createdPost.title.length).toBeGreaterThan(0);
  });

  // Response structure validation
  test('Response should have consistent structure', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${POSTS_ENDPOINT}?_limit=5`);

    expect(response.status()).toBe(200);
    const posts = await getResponseJSON(response);

    posts.forEach(post => {
      expect(typeof post.userId).toBe('number');
      expect(typeof post.id).toBe('number');
      expect(typeof post.title).toBe('string');
      expect(typeof post.body).toBe('string');
    });
  });

  // Content-Type header validation
  test('Response Content-Type should be application/json', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${POSTS_ENDPOINT}`);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
  });
});
