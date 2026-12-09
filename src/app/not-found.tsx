import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="text-[26px] leading-8 font-bold tracking-tight">페이지를 찾을 수 없습니다</h1>
      <p className="text-sm text-muted">주소가 잘못됐거나 삭제된 페이지입니다.</p>
      <Link href="/" className="text-sm font-semibold underline underline-offset-4 hover:text-muted">
        대시보드로 돌아가기
      </Link>
    </div>
  );
}
