const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/db');

let token;

beforeAll(async () => {
  await db.execute('DELETE FROM tasks');
  await db.execute('DELETE FROM projects');
  await db.execute('DELETE FROM users');

  await request(app)
    .post('/api/register')
    .send({ name: 'Owner', email: 'owner@example.com', password: 'secret123' });

  const res = await request(app)
    .post('/api/token')
    .send({ email: 'owner@example.com', password: 'secret123' });

  token = res.body.access;
});

afterAll(async () => {
  await db.end();
});

describe('Projects', () => {
  it('should create a project', async () => {
    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'My Project', description: 'Test proj' });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe('My Project');
  });

  it('should list projects', async () => {
    const res = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
