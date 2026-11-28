type ApiJson = Record<string, unknown>;

/**
 * API Endpoint Tests
 */

describe('API Endpoints', () => {
  const baseUrl = 'http://localhost:3000/api';

  describe('Auth', () => {
    it('POST /api/auth/signup - should create user', async () => {
      const response = await fetch(`${baseUrl}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'TestPass123!'
        })
      });

      expect(response.status).toBe(201);
    });

    it('POST /api/auth/login - should authenticate user', async () => {
      const response = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'TestPass123!'
        })
      });

      expect(response.status).toBe(200);
    });
  });

  describe('Credits', () => {
    it('GET /api/credits/balance - should return balance', async () => {
      const response = await fetch(`${baseUrl}/credits/balance`);

      expect(response.status).toBe(200);

      const data = await response.json() as ApiJson;
      expect(data.balance).toBeDefined();
    });

    it('GET /api/credits/ledger - should return transactions', async () => {
      const response = await fetch(`${baseUrl}/credits/ledger`);

      expect(response.status).toBe(200);

      const data = await response.json() as ApiJson;
      expect(data.transactions).toBeDefined();
      expect(Array.isArray(data.transactions)).toBe(true);
    });
  });

  describe('Webhooks', () => {
    it('GET /api/webhooks - should list webhooks', async () => {
      const response = await fetch(`${baseUrl}/webhooks`);

      expect(response.status).toBe(200);

      const data = await response.json() as ApiJson;
      expect(data.webhooks).toBeDefined();
    });
  });

  describe('Monitoring', () => {
    it('GET /api/monitoring - should list monitors', async () => {
      const response = await fetch(`${baseUrl}/monitoring`);

      expect(response.status).toBe(200);

      const data = await response.json() as ApiJson;
      expect(data.monitors).toBeDefined();
    });
  });
});
