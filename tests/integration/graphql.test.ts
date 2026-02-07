import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createTestAsset } from '../utils/test-db.js';

let app: Awaited<ReturnType<typeof createApp>>;

beforeAll(async () => {
  app = await createApp();
});

describe('GraphQL API', () => {
  it('queries assets with pagination', async () => {
    await Promise.all([
      createTestAsset({ name: 'Graph Asset 1' }),
      createTestAsset({ name: 'Graph Asset 2' }),
      createTestAsset({ name: 'Graph Asset 3' })
    ]);

    const query = `#graphql
      query Assets($limit: Int, $offset: Int) {
        assets(limit: $limit, offset: $offset) {
          total
          limit
          offset
          items {
            id
            name
            status
          }
        }
      }
    `;

    const response = await request(app)
      .post('/graphql')
      .send({ query, variables: { limit: 2, offset: 1 } })
      .expect(200);

    expect(response.body.data.assets.total).toBe(3);
    expect(response.body.data.assets.limit).toBe(2);
    expect(response.body.data.assets.items).toHaveLength(2);
  });

  it('mutates config via updateConfig', async () => {
    const mutation = `#graphql
      mutation UpdateConfig($patch: ConfigUpdateInput!) {
        updateConfig(patch: $patch) {
          siteName
          refreshInterval
          threshold
        }
      }
    `;

    const variables = { patch: { siteName: 'GraphQL Config', threshold: 65 } };

    const response = await request(app)
      .post('/graphql')
      .send({ query: mutation, variables })
      .expect(200);

    expect(response.body.data.updateConfig.siteName).toBe('GraphQL Config');
    expect(response.body.data.updateConfig.threshold).toBe(65);
  });
});
