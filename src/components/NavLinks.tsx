"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = { href: string; label: string };
type Props = { items: NavItem[] };

/** 상단 메뉴. 지금 보고 있는 메뉴를 굵은 글씨와 밑줄로 표시한다. 주소를 읽으므로 <Suspense> 안에서 렌더링한다. */
export function NavLinks({ items }: Props) {
  const pathname = usePathname();
  return <NavList items={items} isActive={(href) => (href === "/" ? pathname === "/" : pathname.startsWith(href))} />;
}

/** 주소를 모를 때(미리 렌더링 중) 보여 줄 메뉴. 현재 메뉴 표시만 없다. */
export function NavLinksFallback({ items }: Props) {
  return <NavList items={items} isActive={() => false} />;
}

function NavList({ items, isActive }: Props & { isActive: (href: string) => boolean }) {
  return (
    // 좁은 화면에서는 두 번째 줄 전체를 쓰고, 넘치면 가로로 스크롤한다.
    <ul className="order-last -mx-3 flex w-[calc(100%+1.5rem)] gap-1 overflow-x-auto text-sm whitespace-nowrap md:order-none md:mx-0 md:w-auto md:overflow-visible">
      {items.map((item) => {
        const active = isActive(item.href);
        return (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative block rounded-full px-3 py-2 transition-colors duration-150 hover:bg-surface-muted md:px-4 md:py-2.5 ${
                active
                  ? "bg-surface-muted font-semibold text-ink md:bg-transparent md:after:absolute md:after:inset-x-4 md:after:-bottom-5 md:after:h-0.5 md:after:rounded-full md:after:bg-ink"
                  : "text-muted hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
