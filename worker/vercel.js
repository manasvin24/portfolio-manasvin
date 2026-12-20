import { createHash } from 'node:crypto';
import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { recordVisit } from './index.js';

const options = { access: 'private', contentType: 'application/json', addRandomSuffix: false };

export const store = {
  async hello(day, country, name) {
    const id = createHash('sha256').update(name).digest('hex');
    await put(`hellos/${day}/${country}/${id}.json`, JSON.stringify({ day, country, name }), {
      ...options, allowOverwrite: true
    });
  },
  async view(day, country) {
    const key = `views/${day}/${country}.json`;
    for (let attempt = 0; attempt < 5; attempt++) {
      const current = await get(key, { access: 'private', useCache: false });
      const views = current ? (await new Response(current.stream).json()).views : 0;
      try {
        await put(key, JSON.stringify({ day, country, views: views + 1 }), {
          ...options, ifMatch: current?.blob.etag
        });
        return;
      } catch (error) {
        if (attempt === 4 || (current && !(error instanceof BlobPreconditionFailedError))) throw error;
      }
    }
  }
};

export function handler(path) {
  return {
    async fetch(request) {
      try {
        return await recordVisit(request, store, path);
      } catch (error) {
        console.error('Visitor storage unavailable', error.name);
        return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
      }
    }
  };
}
