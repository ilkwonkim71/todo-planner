import { connectDB } from "@/lib/db";
import { Goal } from "@/models/Goal";

/** 화면에 넘기는 목표 데이터 (직렬화 가능한 평범한 객체). */
export type GoalView = {
  id: string;
  title: string;
  description: string;
  year: number;
};

/** 1년 목표 전체. 연도는 최근 순, 같은 해에서는 만든 순서. */
export async function listYearGoals(): Promise<GoalView[]> {
  await connectDB();
  const docs = await Goal.find({ horizon: "1y" })
    .sort({ year: -1, createdAt: 1 })
    .lean();

  return docs.map((doc) => ({
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description ?? "",
    year: doc.year,
  }));
}
