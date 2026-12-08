import { Suspense } from "react";
import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import { getWeekStart } from "@/lib/week";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <section>
        <h1 className="text-2xl font-bold">대시보드</h1>
        <Suspense fallback={<p className="text-sm text-zinc-500">이번 주 확인 중…</p>}>
          <ThisWeek />
        </Suspense>
      </section>

      <section className="rounded-lg border border-dashed border-zinc-300 p-6 text-sm text-zinc-500 dark:border-zinc-700">
        이번 주 목표와 할 일은 Phase 2~4에서 이곳에 표시됩니다.
      </section>

      <Suspense fallback={<p className="text-sm text-zinc-500">DB 연결 확인 중…</p>}>
        <DbStatus />
      </Suspense>
    </div>
  );
}

async function ThisWeek() {
  await connection(); // '오늘'은 요청 시점마다 달라진다
  return (
    <p className="mt-1 text-sm text-zinc-500">
      이번 주: {getWeekStart()} (월) 시작
    </p>
  );
}

async function DbStatus() {
  await connection();
  const result = await checkDB();
  return result.ok ? (
    <p className="text-xs text-emerald-600">DB 연결됨: {result.dbName}</p>
  ) : (
    <p className="text-xs text-red-600">DB 연결 실패: {result.message}</p>
  );
}

async function checkDB(): Promise<
  { ok: true; dbName: string } | { ok: false; message: string }
> {
  try {
    const mongoose = await connectDB();
    return { ok: true, dbName: mongoose.connection.name };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}
