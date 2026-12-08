import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getWeekStart } from "@/lib/week";

/** /board → 이번 주 칸반(/board/yyyy-MM-dd)으로 보낸다. */
export default function BoardIndexPage() {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">이번 주로 이동 중…</p>}>
      <RedirectToThisWeek />
    </Suspense>
  );
}

async function RedirectToThisWeek(): Promise<null> {
  await connection();
  redirect(`/board/${getWeekStart()}`);
}
