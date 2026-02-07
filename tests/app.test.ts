import request from 'supertest';
import { createApp } from '../src/app.js';

describe('ops-api server', () => {
  it('returns rest health payload', async () => {
    const app = await createApp();
    const response = await request(app).get('/health').expect(200);

    expect(response.body).toMatchObject({
      ok: true
    });
  });

  it('responds to graphql health query', async () => {
    const app = await createApp();
    const query = `#graphql
      query Health {
        health {
          status
          service
          version
        }
      }
    `;

    const response = await request(app)
      .post('/graphql')
      .send({ query })
      .expect(200);

    expect(response.body.data.health.status).toBe('ok');
  });
});
