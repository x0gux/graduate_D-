"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styled from "styled-components";
import { HomeIcon, PersonIcon, TrophyIcon } from "./icons";

const NAV_ITEMS = [
  { key: "home", href: "/", label: "홈", Icon: HomeIcon },
  { key: "ranking", href: "/ranking", label: "랭킹", Icon: TrophyIcon },
  { key: "my", href: "/my", label: "MY", Icon: PersonIcon },
] as const;

const Nav = styled.nav`
  position: absolute;
  bottom: 28px;
  left: 50%;
  z-index: 40;
  width: calc(100% - 32px);
  max-width: 390px;
  height: 64px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 32px;
  background: ${({ theme }) => theme.colors.glass};
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transform: translateX(-50%);
`;

const NavInner = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: min(31.3%, 113px);
  width: 100%;
  height: 100%;
`;

const NavItem = styled(Link)<{ $active: boolean; $isHome: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  color: ${({ theme, $active, $isHome }) =>
    $active
      ? theme.colors.accent
      : $isHome
        ? theme.colors.text55
        : theme.colors.text70};
  transition: color 140ms ease;
`;

const NavIcon = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  color: inherit;
`;

const NavLabel = styled.span`
  color: inherit;
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 10px;
  font-weight: 400;
  line-height: normal;
  white-space: nowrap;
`;

export function BottomNav() {
  const pathname = usePathname();
  const activeKey = pathname.startsWith("/ranking")
    ? "ranking"
    : pathname.startsWith("/my")
      ? "my"
      : "home";

  return (
    <Nav aria-label="주요 메뉴">
      <NavInner>
        {NAV_ITEMS.map(({ key, href, label, Icon }) => {
          const active = activeKey === key;
          return (
            <NavItem
              key={key}
              href={href}
              $active={active}
              $isHome={key === "home"}
              aria-current={active ? "page" : undefined}
            >
              <NavIcon>
                <Icon size={key === "ranking" ? 20 : 22} />
              </NavIcon>
              <NavLabel>{label}</NavLabel>
            </NavItem>
          );
        })}
      </NavInner>
    </Nav>
  );
}
