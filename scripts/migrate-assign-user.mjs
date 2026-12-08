// 로그인 기능 도입 전 데이터(userId 없음)를 한 GitHub 사용자에게 연결하는 마이그레이션.
//
// 사용법 (먼저 그 GitHub 계정으로 앱에 한 번 로그인해 users 문서를 만든다):
//   npm run migrate:assign-user -- <GitHub username> [--dry-run]
//
// 하는 일 (여러 번 실행해도 안전하다):
//   1. goals, weeklyplans, weeklyobjectives, tasks에서 userId가 없는 문서에 그 사용자의 _id를 넣는다.
//   2. weeklyplans의 예전 weekStart 단독 unique 인덱스를 지우고 (userId, weekStart) unique 인덱스를 만든다.
//      예전 인덱스가 남아 있으면 다른 사용자가 같은 주를 저장할 수 없다.
import mongoose from "mongoose";

const COLLECTIONS = ["goals", "weeklyplans", "weeklyobjectives", "tasks"];
const ORPHAN = { $or: [{ userId: { $exists: false } }, { userId: null }] };

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const username = args.find((a) => !a.startsWith("--"));

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI가 없습니다. .env.local을 확인하세요.");
  process.exit(1);
}
if (!username) {
  console.error("사용법: npm run migrate:assign-user -- <GitHub username> [--dry-run]");
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
const db = mongoose.connection.db;

try {
  const user = await db.collection("users").findOne({ username });
  if (!user) {
    console.error(`'${username}' 사용자가 없습니다. 먼저 그 GitHub 계정으로 앱에 한 번 로그인하세요.`);
    process.exitCode = 1;
  } else {
    console.log(`${dryRun ? "[미리보기] " : ""}userId가 없는 데이터를 '${username}'에게 연결합니다.`);
    for (const name of COLLECTIONS) {
      const collection = db.collection(name);
      const count = await collection.countDocuments(ORPHAN);
      if (!dryRun && count > 0) await collection.updateMany(ORPHAN, { $set: { userId: user._id } });
      console.log(`  ${name}: ${count}개`);
    }

    const plans = db.collection("weeklyplans");
    const indexes = (await db.listCollections({ name: "weeklyplans" }).hasNext()) ? await plans.indexes() : [];
    const legacy = indexes.find(
      (index) => index.unique && Object.keys(index.key).length === 1 && index.key.weekStart === 1,
    );
    if (legacy) {
      if (!dryRun) await plans.dropIndex(legacy.name);
      console.log(`  weeklyplans: 예전 인덱스 '${legacy.name}' 삭제`);
    }
    if (!dryRun) await plans.createIndex({ userId: 1, weekStart: 1 }, { unique: true });
    console.log(dryRun ? "미리보기만 했습니다. --dry-run 없이 실행하면 반영됩니다." : "완료했습니다.");
  }
} finally {
  await mongoose.disconnect();
}
