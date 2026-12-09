"use client"; // 오류 경계는 클라이언트 컴포넌트여야 한다

import { useEffect } from "react";
import { primaryButtonClass } from "@/components/ui";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="flex flex-col items-start gap-3">
      <h1 className="text-[26px] leading-8 font-bold tracking-tight">문제가 생겼습니다</h1>
      <p className="text-sm text-muted">
        데이터를 불러오지 못했습니다. 인터넷 연결이나 DB 설정(.env.local의 MONGODB_URI)을 확인한 뒤 다시 시도해 주세요.
      </p>
      <button type="button" onClick={() => retry()} className={primaryButtonClass}>
        다시 시도
      </button>
    </div>
  );
}
