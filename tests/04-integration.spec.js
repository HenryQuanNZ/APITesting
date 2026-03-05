const { test, expect } = require('@playwright/test');
const { getResponseJSON } = require('./utils/api-helpers');

test.describe('Integration Tests - Multi-step API Scenarios', () => {
  const BASE_URL = 'https://jsonplaceholder.typicode.com';

  // Scenario 1: Create post, then add comments to it
  test('Should create a post and add comments to it', async ({ request }) => {
    // Step 1: Create a new post
    const newPost = {
      userId: 1,
      title: 'Integration Test Post',
      body: 'This post is created for integration testing purposes.',
    };

    const createPostResponse = await request.post(`${BASE_URL}/posts`, {
      data: newPost,
    });

    expect(createPostResponse.status()).toBe(201);
    const createdPost = await getResponseJSON(createPostResponse);
    const postId = createdPost.id;

    expect(postId).toBeTruthy();

    // Step 2: Add comment to the created post
    const newComment = {
      postId: postId,
      name: 'Integration Test Comment',
      email: 'integration@test.com',
      body: 'This is a comment on the integration test post.',
    };

    const createCommentResponse = await request.post(`${BASE_URL}/comments`, {
      data: newComment,
    });

    expect(createCommentResponse.status()).toBe(201);
    const createdComment = await getResponseJSON(createCommentResponse);

    expect(createdComment.postId).toBe(postId);
    expect(createdComment.name).toBe(newComment.name);
  });

  // Scenario 2: Get user, fetch their posts, then fetch comments on those posts
  test('Should fetch user details and their associated content', async ({ request }) => {
    const userId = 1;

    // Step 1: Fetch user details
    const userResponse = await request.get(`${BASE_URL}/users/${userId}`);
    expect(userResponse.status()).toBe(200);
    const user = await getResponseJSON(userResponse);

    expect(user.id).toBe(userId);
    expect(user.name).toBeTruthy();

    // Step 2: Fetch posts by this user
    const postsResponse = await request.get(`${BASE_URL}/posts?userId=${userId}`);
    expect(postsResponse.status()).toBe(200);
    const posts = await getResponseJSON(postsResponse);

    expect(posts.length).toBeGreaterThan(0);
    const firstPostId = posts[0].id;

    // Step 3: Fetch comments on the first post
    const commentsResponse = await request.get(
      `${BASE_URL}/posts/${firstPostId}/comments`
    );
    expect(commentsResponse.status()).toBe(200);
    const comments = await getResponseJSON(commentsResponse);

    expect(Array.isArray(comments)).toBeTruthy();
    comments.forEach(comment => {
      expect(comment.postId).toBe(firstPostId);
    });
  });

  // Scenario 3: CRUD operations in sequence
  test('Should perform full CRUD cycle on a resource', async ({ request }) => {
    const userId = 1; // Use existing user for CRUD demo

    // READ
    const readResponse = await request.get(`${BASE_URL}/users/${userId}`);
    expect(readResponse.status()).toBe(200);
    const readUser = await getResponseJSON(readResponse);
    expect(readUser.id).toBe(userId);

    // CREATE - Demonstrate POST
    const newUser = {
      name: 'CRUD Test User',
      email: 'crud@test.com',
      username: 'crudtestuser',
    };

    const createResponse = await request.post(`${BASE_URL}/users`, {
      data: newUser,
    });
    expect(createResponse.status()).toBe(201);
    const createdUser = await getResponseJSON(createResponse);
    expect(createdUser.name).toBe(newUser.name);

    // UPDATE - Demonstrate PUT
    const updateData = {
      ...newUser,
      email: 'updated.crud@test.com',
    };

    const updateResponse = await request.put(`${BASE_URL}/users/${userId}`, {
      data: updateData,
    });
    expect(updateResponse.status()).toBe(200);
    const updatedUser = await getResponseJSON(updateResponse);
    expect(updatedUser.email).toBe(updateData.email);

    // DELETE - Demonstrate DELETE
    const deleteResponse = await request.delete(`${BASE_URL}/users/${userId}`);
    expect(deleteResponse.status()).toBe(200);
  });

  // Scenario 4: Error handling and edge cases
  test('Should handle errors gracefully in multi-step workflow', async ({ request }) => {
    // Try to fetch non-existent resource
    const invalidUserResponse = await request.get(`${BASE_URL}/users/99999`);
    expect(invalidUserResponse.status()).toBe(404);

    // Continue with valid request after error
    const validUserResponse = await request.get(`${BASE_URL}/users/1`);
    expect(validUserResponse.status()).toBe(200);
    const user = await getResponseJSON(validUserResponse);
    expect(user.id).toBe(1);
  });

  // Scenario 5: Data consistency validation
  test('Should validate data consistency across related endpoints', async ({ request }) => {
    const userId = 1;

    // Get user details
    const userResponse = await request.get(`${BASE_URL}/users/${userId}`);
    const user = await getResponseJSON(userResponse);

    // Get all posts
    const allPostsResponse = await request.get(`${BASE_URL}/posts`);
    const allPosts = await getResponseJSON(allPostsResponse);

    // Get user's specific posts
    const userPostsResponse = await request.get(`${BASE_URL}/posts?userId=${userId}`);
    const userPosts = await getResponseJSON(userPostsResponse);

    // Verify all user's posts exist in the complete list
    userPosts.forEach(userPost => {
      const foundInAll = allPosts.some(p => p.id === userPost.id);
      expect(foundInAll).toBeTruthy();
    });
  });

  // Scenario 6: Parallel requests to multiple endpoints
  test('Should handle parallel requests to multiple endpoints', async ({ request }) => {
    // Make multiple requests in parallel
    const [usersResponse, postsResponse, commentsResponse] = await Promise.all([
      request.get(`${BASE_URL}/users?_limit=5`),
      request.get(`${BASE_URL}/posts?_limit=5`),
      request.get(`${BASE_URL}/comments?_limit=5`),
    ]);

    // Validate all responses
    expect(usersResponse.status()).toBe(200);
    expect(postsResponse.status()).toBe(200);
    expect(commentsResponse.status()).toBe(200);

    const users = await getResponseJSON(usersResponse);
    const posts = await getResponseJSON(postsResponse);
    const comments = await getResponseJSON(commentsResponse);

    expect(users.length).toBeGreaterThan(0);
    expect(posts.length).toBeGreaterThan(0);
    expect(comments.length).toBeGreaterThan(0);
  });

  // Scenario 7: Pagination workflow
  test('Should handle pagination across multiple requests', async ({ request }) => {
    const limit = 5;
    const pages = [];

    // Fetch first 3 pages
    for (let page = 1; page <= 3; page++) {
      const response = await request.get(
        `${BASE_URL}/posts?_page=${page}&_limit=${limit}`
      );
      expect(response.status()).toBe(200);
      const data = await getResponseJSON(response);
      pages.push(data);
    }

    // Verify we got different data on each page
    expect(pages[0].length).toBeGreaterThan(0);
    expect(pages[1].length).toBeGreaterThan(0);

    // Verify no overlapping IDs between pages
    const page1Ids = pages[0].map(p => p.id);
    const page2Ids = pages[1].map(p => p.id);
    const overlap = page1Ids.filter(id => page2Ids.includes(id));
    expect(overlap.length).toBe(0);
  });

  // Scenario 8: Request headers and custom data
  test('Should include custom headers in requests', async ({ request }) => {
    const customHeaders = {
      'X-Custom-Header': 'CustomValue',
      'X-Request-ID': `test-${Date.now()}`,
    };

    const response = await request.get(`${BASE_URL}/users/1`, {
      headers: customHeaders,
    });

    expect(response.status()).toBe(200);
    const user = await getResponseJSON(response);
    expect(user.id).toBe(1);
  });

  // Scenario 9: Response status code variations
  test('Should handle various HTTP status codes correctly', async ({ request }) => {
    // 200 OK
    const okResponse = await request.get(`${BASE_URL}/users/1`);
    expect(okResponse.status()).toBe(200);

    // 201 Created
    const createdResponse = await request.post(`${BASE_URL}/posts`, {
      data: {
        userId: 1,
        title: 'Test',
        body: 'Test body',
      },
    });
    expect(createdResponse.status()).toBe(201);

    // 404 Not Found
    const notFoundResponse = await request.get(`${BASE_URL}/users/99999`);
    expect(notFoundResponse.status()).toBe(404);
  });

  // Scenario 10: Large dataset handling
  test('Should handle requests with large result sets', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/comments`);

    expect(response.status()).toBe(200);
    const comments = await getResponseJSON(response);

    expect(comments.length).toBeGreaterThan(100);

    // Verify structure consistency across large dataset
    comments.slice(0, 50).forEach(comment => {
      expect(comment.id).toBeTruthy();
      expect(comment.postId).toBeTruthy();
      expect(comment.email).toBeTruthy();
    });
  });
});
