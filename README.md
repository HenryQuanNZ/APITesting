# API Testing Demo with Playwright

A professional API testing project demonstrating comprehensive REST API testing using Playwright Test framework. This project is designed as an interview demo showcasing API testing best practices.

## 🎯 Project Overview

This project tests the **JSONPlaceholder** API (https://jsonplaceholder.typicode.com), a free fake JSON REST API for testing and prototyping. The test suite covers:

- ✅ **CRUD Operations**: Create, Read, Update, Delete operations
- ✅ **Multiple Endpoints**: Users, Posts, Comments APIs
- ✅ **Data Validation**: Response structure and field validation
- ✅ **Error Handling**: 404s, validation errors, edge cases
- ✅ **Integration Tests**: Multi-step workflows and data consistency
- ✅ **Performance Tests**: Response time validation
- ✅ **Advanced Scenarios**: Pagination, filtering, nested routes

## 📁 Project Structure

```
APITesting/
├── package.json                 # Project dependencies
├── playwright.config.js         # Playwright configuration
├── README.md                    # This file
└── tests/
    ├── 01-users.spec.js        # Users API tests (CRUD)
    ├── 02-posts.spec.js        # Posts API tests (CRUD)
    ├── 03-comments.spec.js     # Comments API tests (CRUD)
    ├── 04-integration.spec.js  # Integration & multi-step tests
    ├── fixtures/
    │   └── api-fixture.js      # Custom Playwright fixtures
    └── utils/
        └── api-helpers.js      # Reusable helper functions
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

```bash
# Navigate to project directory
cd APITesting

# Install dependencies
npm install
```

This will install Playwright Test framework with all required dependencies.

## 🧪 Running Tests

### Run all tests
```bash
npm test
```

### Run with UI mode (interactive)
```bash
npm run test:ui
```

### Run in headed mode (see browser)
```bash
npm run test:headed
```

### Run in debug mode
```bash
npm run test:debug
```

### View test report
```bash
npm run report
```

## 📊 Test Suites Breakdown

### 1. Users API Tests (`01-users.spec.js`)
- Get all users
- Get specific user by ID
- Create new user (POST)
- Update user completely (PUT)
- Partial user update (PATCH)
- Delete user
- Error handling (404 responses)
- Response header validation
- Performance testing

### 2. Posts API Tests (`02-posts.spec.js`)
- Get all posts
- Filter posts by userId
- Get specific post
- Pagination support
- Create new post (POST)
- Update post (PUT)
- Partial update (PATCH)
- Delete post
- Get comments for a post (nested route)
- Data format validation
- Content-Type validation

### 3. Comments API Tests (`03-comments.spec.js`)
- Get all comments
- Filter by postId and email
- Get specific comment
- Create comment (POST)
- Update comment (PUT/PATCH)
- Delete comment
- Email format validation
- Data type validation
- Multiple filter parameters
- Performance testing

### 4. Integration Tests (`04-integration.spec.js`)
- Create post and add comments (workflow)
- Get user and their associated content
- Full CRUD cycle in sequence
- Error handling in workflows
- Data consistency validation
- Parallel requests
- Pagination workflows
- Custom headers
- HTTP status code handling
- Large dataset handling

## 🛠️ Key Features

### Helper Functions (`utils/api-helpers.js`)
- `validateSuccessResponse()` - Check HTTP 2xx status
- `validateRequiredFields()` - Ensure required fields exist
- `validateDataType()` - Type validation
- `getResponseJSON()` - Safe JSON parsing
- `validatePaginationHeaders()` - Parse pagination info

### Test Patterns Demonstrated

1. **Arrange-Act-Assert Pattern**
   ```javascript
   test('Test description', async ({ request }) => {
     // Arrange
     const data = { /* setup */ };

     // Act
     const response = await request.post(url, { data });

     // Assert
     expect(response.status()).toBe(201);
   });
   ```

2. **Data Validation**
   ```javascript
   validateRequiredFields(user, ['id', 'name', 'email']);
   expect(user.email).toContain('@');
   ```

3. **Error Scenarios**
   ```javascript
   const response = await request.get(`/users/99999`);
   expect(response.status()).toBe(404);
   ```

4. **Integration Workflows**
   ```javascript
   // Create resource
   const createResp = await request.post('/posts', { data });
   const post = await getResponseJSON(createResp);

   // Use created resource
   const commentResp = await request.post('/comments', {
     data: { postId: post.id, ...comment }
   });
   ```

## 📈 Interview Talking Points

When presenting this project in an interview, highlight:

1. **Test Organization**: Clear test structure with meaningful names
2. **CRUD Coverage**: Comprehensive coverage of all HTTP methods
3. **Data Validation**: Multiple validation strategies
4. **Error Handling**: Proper error scenario testing
5. **Reusability**: Helper functions and utilities
6. **Best Practices**:
   - Fixtures for setup
   - Async/await patterns
   - Proper assertions
   - Clean test data
7. **Scalability**: Easy to extend with more endpoints
8. **Reporting**: HTML reports and JSON output
9. **Performance**: Response time validation
10. **Integration Testing**: Multi-step workflow testing

## 🔍 Example Test Case

```javascript
test('GET /users/:id - should return specific user', async ({ request }) => {
  const userId = 1;
  const response = await request.get(`https://jsonplaceholder.typicode.com/users/${userId}`);

  // Status validation
  expect(response.status()).toBe(200);

  const user = await getResponseJSON(response);

  // Structure validation
  validateRequiredFields(user, ['id', 'name', 'email', 'username']);

  // Data validation
  expect(user.id).toBe(userId);
  expect(user.email).toContain('@');
  expect(user.name).toBeTruthy();
});
```

## 📝 Configuration

### Playwright Config (`playwright.config.js`)
- Base URL: `https://jsonplaceholder.typicode.com`
- Test Directory: `./tests`
- Reporters: HTML, List, JSON
- Retries: 0 in local, 2 in CI
- Workers: Parallel execution support

## 🎓 Learning Resources

- [Playwright Test Documentation](https://playwright.dev/docs/intro)
- [API Testing Best Practices](https://playwright.dev/docs/api/class-apirequestcontext)
- [JSONPlaceholder API Documentation](https://jsonplaceholder.typicode.com/)

## 💡 Tips for Interview

1. **Be ready to explain the project structure**
2. **Discuss your approach to test data and fixtures**
3. **Talk about scalability and how to extend tests**
4. **Explain error handling and edge cases**
5. **Demonstrate knowledge of REST principles**
6. **Show familiarity with Playwright API**
7. **Discuss CI/CD integration possibilities**
8. **Mention performance and reliability testing**

## 🚀 Next Steps / Enhancements

To extend this project further, consider:

1. Add authentication testing (JWT, OAuth)
2. Add API response schema validation
3. Add load testing scenarios
4. Add test data factories
5. Add custom reporter implementation
6. Add database state verification
7. Add contract testing
8. Add API mocking for third-party services
9. Add environment configuration
10. Add GitHub Actions CI/CD pipeline

## 📞 Support

For Playwright questions, refer to:
- [Playwright Documentation](https://playwright.dev)
- [Playwright GitHub Issues](https://github.com/microsoft/playwright)

---

**Ready for your interview! Good luck! 🎯**
