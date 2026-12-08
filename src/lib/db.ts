import mongoose from "mongoose";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

// 개발 중 핫 리로드가 일어나도 연결을 하나만 유지하도록 전역에 캐시한다.
const globalForMongoose = globalThis as typeof globalThis & {
  mongooseCache?: MongooseCache;
};

const cache: MongooseCache = (globalForMongoose.mongooseCache ??= {
  conn: null,
  promise: null,
});

export async function connectDB(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI가 설정되지 않았습니다. .env.example을 참고해 .env.local을 만들어 주세요.",
    );
  }

  cache.promise ??= mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  try {
    cache.conn = await cache.promise;
  } catch (error) {
    // 실패한 연결은 캐시하지 않고 다음 요청에서 다시 시도한다.
    cache.promise = null;
    throw error;
  }

  return cache.conn;
}
