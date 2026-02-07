import { ZodError } from 'zod';
import {
  assetListParamsSchema,
  assetCreateSchema
} from '../../src/modules/assets/assets.service.js';

describe('assetListParamsSchema', () => {
  it('applies defaults for missing pagination and sorting', () => {
    const result = assetListParamsSchema.parse({});
    expect(result.limit).toBeUndefined();
    expect(result.offset).toBeUndefined();
    expect(result.sortKey).toBeUndefined();
    expect(result.sortDir).toBeUndefined();
  });

  it('rejects invalid sort key', () => {
    expect(() =>
      assetListParamsSchema.parse({
        sortKey: 'invalid'
      })
    ).toThrow(ZodError);
  });

  it('rejects out-of-range limit', () => {
    expect(() => assetListParamsSchema.parse({ limit: 0 })).toThrow(ZodError);
    expect(() => assetListParamsSchema.parse({ limit: 1000 })).toThrow(ZodError);
  });
});

describe('assetCreateSchema', () => {
  const basePayload = {
    name: 'Edge Router',
    status: 'OK',
    location: 'us-east-1',
    score: 80
  };

  it('accepts valid payloads', () => {
    expect(() => assetCreateSchema.parse(basePayload)).not.toThrow();
  });

  it('rejects short names', () => {
    expect(() => assetCreateSchema.parse({ ...basePayload, name: 'A' })).toThrow(ZodError);
  });

  it('rejects scores outside 0..100', () => {
    expect(() => assetCreateSchema.parse({ ...basePayload, score: -1 })).toThrow(ZodError);
    expect(() => assetCreateSchema.parse({ ...basePayload, score: 101 })).toThrow(ZodError);
  });
});
