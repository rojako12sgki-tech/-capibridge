/**
 * Test Setup
 */

// Mock environment variables
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/capibridge_test';
process.env.STRIPE_SECRET_KEY = 'sk_test_mock';
process.env.RESEND_API_KEY = 're_test_mock';

// Mock fetch
global.fetch = jest.fn();

// Clear mocks before each test
beforeEach(() => {
  jest.clearAllMocks();
});

// Close database connections after all tests
afterAll(async () => {
  // Cleanup
});
