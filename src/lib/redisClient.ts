import Redis from 'ioredis';

let client: Redis | null = null;
if (process.env.REDIS_URL) {
  client = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    reconnectOnError(err) {
      return true;
    },
  });
}

export default client;
