import { getCurrentUser } from "@/lib/auth/session";
import { ghostButtonClass } from "@/components/ui";

/** 상단 메뉴의 로그인 사용자 표시와 로그아웃 버튼. 쿠키를 읽으므로 <Suspense> 안에서 렌더링한다. */
export async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="flex items-center gap-2 text-sm">
      {user.avatarUrl && (
        // 24px 작은 프로필 사진이라 최적화 없이 GitHub 주소를 그대로 쓴다.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.avatarUrl} alt="" width={24} height={24} className="rounded-full" />
      )}
      {/* 좁은 화면에서는 눈에 안 보이게 하되, 화면 낭독기는 계속 읽도록 sr-only를 쓴다. */}
      <span className="sr-only text-muted sm:not-sr-only">{user.username}</span>
      <form action="/auth/logout" method="post">
        <button type="submit" className={ghostButtonClass}>
          로그아웃
        </button>
      </form>
    </div>
  );
}
