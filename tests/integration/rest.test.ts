import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createTestAsset, createTestKpi } from '../utils/test-db.js';

let app: Awaited<ReturnType<typeof createApp>>;

beforeAll(async () => {
  app = await createApp();
});

describe('REST API', () => {
  it('GET /health responds with ok', async () => {
    const response = await request(app).get('/health').expect(200);
    expect(response.body).toEqual({ ok: true });
  });

  it('GET /api/assets returns paginated items', async () => {
    await Promise.all([
      createTestAsset({ name: 'Asset A' }),
      createTestAsset({ name: 'Asset B' }),
      createTestAsset({ name: 'Asset C' })
    ]);

    const response = await request(app).get('/api/assets?limit=2&offset=0').expect(200);
    expect(response.body.items).toHaveLength(2);
    expect(response.body.total).toBe(3);
    expect(response.body.limit).toBe(2);
    expect(response.body.offset).toBe(0);
  });

  it('supports filtering and sorting', async () => {
    await createTestAsset({ name: 'Router Alpha', status: 'OK', score: 90 });
    await createTestAsset({ name: 'Router Beta', status: 'WARN', score: 70 });
    await createTestAsset({ name: 'Switch Gamma', status: 'OK', score: 50 });

    const response = await request(app)
      .get('/api/assets?q=Router&sortKey=name&sortDir=desc')
      .expect(200);

    expect(response.body.total).toBe(2);
    expect(response.body.items[0].name).toBe('Router Beta');
    expect(response.body.items[1].name).toBe('Router Alpha');
  });

  it('supports full asset CRUD lifecycle', async () => {
    const createPayload = {
      name: 'API Asset',
      status: 'OK',
      location: 'us-east-1',
      score: 88
    };

    const createRes = await request(app).post('/api/assets').send(createPayload).expect(201);
    const id = createRes.body.id;

    const getRes = await request(app).get(`/api/assets/${id}`).expect(200);
    expect(getRes.body.name).toBe('API Asset');

    const patchRes = await request(app)
      .patch(`/api/assets/${id}`)
      .send({ score: 42, status: 'WARN' })
      .expect(200);
    expect(patchRes.body.score).toBe(42);
    expect(patchRes.body.status).toBe('WARN');

    await request(app).delete(`/api/assets/${id}`).expect(204);
    await request(app).get(`/api/assets/${id}`).expect(404);
  });

  it('returns and updates config', async () => {
    const getResponse = await request(app).get('/api/config').expect(200);
    expect(getResponse.body.siteName).toBeDefined();

    const patchResponse = await request(app)
      .patch('/api/config')
      .send({ siteName: 'Test Control Center', refreshInterval: 45 })
      .expect(200);
    expect(patchResponse.body.siteName).toBe('Test Control Center');
    expect(patchResponse.body.refreshInterval).toBe(45);
  });

  it('GET /api/kpis returns snapshot list', async () => {
    await Promise.all([createTestKpi({ label: 'uptime', value: '99.9' }), createTestKpi({ label: 'alerts', value: '5' })]);
    const response = await request(app).get('/api/kpis?limit=2').expect(200);
    expect(response.body).toHaveLength(2);
    expect(response.body[0]).toHaveProperty('label');
  });
});
