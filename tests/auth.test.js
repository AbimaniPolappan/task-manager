const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/db');

beforeAll(async () => {
  await db.execute('DELETE FROM tasks');
  await db.execute('DELETE FROM projects');
  await db.execute('DELETE FROM users');
});

afterAll(async () => {
  await db.end();
});

describe('Auth', () => {
  it('should register a user', async () => {
    const res = await request(app)
      .post('/api/register')
      .send({ name: 'Test', email: 'test@example.com', password: 'secret123' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
  });

  it('should obtain a token', async () => {
    const res = await request(app)
      .post('/api/token')
      .send({ email: 'test@example.com', password: 'secret123' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('access');
  });
});
