"use client";

import Link from "next/link";
import styled from "styled-components";
import { BottomNav } from "@/components/BottomNav";
import { AdminScreen } from "@/components/admin/AdminScreen";
import { useSession } from "@/lib/session";

const Screen = styled.main`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 24px 92px;
  background: ${({ theme }) => theme.colors.bg};
  text-align: center;
`;

const Title = styled.h1`
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 24px;
  font-weight: 400;
  letter-spacing: -0.02em;
`;

const Message = styled.p`
  color: ${({ theme }) => theme.colors.muted2};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.55;
  word-break: keep-all;
`;

const LoginButton = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 180px;
  height: 48px;
  margin-top: 14px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 17px;
  font-weight: 400;
`;

export default function AdminPage() {
  const { user } = useSession();

  if (user?.isAdmin) {
    return <AdminScreen />;
  }

  return (
    <Screen>
      <Title>관리자 페이지</Title>
      {user ? (
        <Message>
          관리자 계정만 접근할 수 있어요.
          <br />
          관리자 계정으로 로그인해주세요.
        </Message>
      ) : (
        <>
          <Message>
            관리자 계정으로 로그인해야
            <br />
            신고내역을 관리할 수 있어요.
          </Message>
          <LoginButton href="/my">로그인하러가기</LoginButton>
        </>
      )}
      <BottomNav />
    </Screen>
  );
}
