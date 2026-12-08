import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getWeekStart } from "@/lib/week";

/** /week → 이번 주 계획(/week/yyyy-MM-dd)으로 보낸다. */
export default function WeekIndexPage() {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">이번 주로 이동 중…</p>}>
      <RedirectToThisWeek />
    </Suspense>
  );
}

async function RedirectToThisWeek(): Promise<null> {
  await connection();
  redirect(`/week/${getWeekStart()}`);
}
