import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { UserMenu } from "@/components/auth/UserMenu";
import { NavLinks, NavLinksFallback } from "@/components/NavLinks";
import "./globals.css";

export const metadata: Metadata = {
  title: "할일 + 계획",
  description: "할 일, 주간 계획, 1년 목표를 하나로 연결하는 개인 플래너",
};

const NAV_ITEMS = [
  { href: "/", label: "대시보드" },
  { href: "/goals", label: "목표" },
  { href: "/week", label: "주간 계획" },
  { href: "/board", label: "칸반" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-surface text-ink">
        <header className="sticky top-0 z-20 border-b border-line-soft bg-surface/95 backdrop-blur">
          {/* 좁은 화면: 로고·사용자 메뉴 한 줄 + 메뉴 링크 한 줄. md 이상: 높이 80px 한 줄. */}
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-2 px-6 pt-4 pb-2 md:h-20 md:flex-nowrap md:gap-8 md:px-10 md:py-0">
            <Link href="/" aria-label="할일 + 계획 홈" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-brand">
              <span aria-hidden className="flex size-8 items-center justify-center rounded-full bg-brand text-base text-white">
                ✓
              </span>
              <span>할일 + 계획</span>
            </Link>
            <Suspense fallback={<NavLinksFallback items={NAV_ITEMS} />}>
              <NavLinks items={NAV_ITEMS} />
            </Suspense>
            <div className="ml-auto">
              <Suspense fallback={null}>
                <UserMenu />
              </Suspense>
            </div>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10 md:px-10">{children}</main>
      </body>
    </html>
  );
}
