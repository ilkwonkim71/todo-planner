import { Suspense } from "react";
import { redirect } from "next/navigation";
import { FormError, primaryButtonClass } from "@/components/ui";
import { loginErrorMessage } from "@/lib/auth/oauth";
import { getCurrentUser } from "@/lib/auth/session";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="mx-auto mt-8 flex max-w-md flex-col items-stretch gap-5 rounded-2xl border border-line-soft bg-surface p-8 shadow-float">
      <h1 className="text-[26px] leading-8 font-bold tracking-tight">로그인</h1>
      <p className="text-sm text-muted">
        GitHub 계정으로 로그인하면 내 목표, 주간 계획, 할 일만 볼 수 있습니다.
      </p>
      <Suspense fallback={<p className="text-sm text-muted">확인 중…</p>}>
        <LoginActions searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function LoginActions({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  // 이미 로그인했다면 대시보드로 보낸다.
  if (await getCurrentUser()) redirect("/");

  const { error } = await searchParams;
  const message = loginErrorMessage(typeof error === "string" ? error : undefined);

  return (
    <>
      <FormError message={message} />
      {/* 라우트 핸들러로 가는 링크라 <Link> 대신 <a>를 쓴다. (미리 가져오기 방지) */}
      <a href="/auth/github" className={primaryButtonClass}>
        GitHub로 로그인
      </a>
    </>
  );
}
