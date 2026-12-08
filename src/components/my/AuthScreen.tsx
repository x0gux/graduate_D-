"use client";

import Link from "next/link";
import { useState } from "react";
import styled from "styled-components";
import { BottomNav } from "@/components/BottomNav";
import { LoginForm } from "./LoginForm";
import { SignupForm } from "./SignupForm";

type AuthMode = "login" | "signup";

const Screen = styled.main`
  position: absolute;
  inset: 0;
  overflow: clip;
  background: ${({ theme }) => theme.colors.bg};
`;

const ScrollArea = styled.div`
  position: absolute;
  inset: 0;
  overflow-x: hidden;
  overflow-y: auto;
  padding-bottom: 118px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const Title = styled.h1`
  padding: 69px 8px 0;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(36px, 12.2vw, 48px);
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.1;
  text-align: center;
  white-space: nowrap;
`;

const TightLine = styled.span`
  letter-spacing: -0.06em;
`;

const Subtitle = styled.div`
  margin-top: 44px;
  padding: 0 20px;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 14px;
  font-weight: 400;
  letter-spacing: -0.01em;
  line-height: 1.6;
  text-align: center;
`;

const InlineLink = styled.button`
  color: ${({ theme }) => theme.colors.accent};
  font-family: inherit;
  font-size: inherit;
  letter-spacing: inherit;
`;

const LegalLinks = styled.div`
  margin-top: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
`;

const LegalLink = styled(Link)`
  color: ${({ theme }) => theme.colors.muted3};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.01em;
  text-decoration: underline;
  text-underline-offset: 2px;
`;

const Dot = styled.span`
  color: ${({ theme }) => theme.colors.muted3};
  font-size: 10px;
`;

export function AuthScreen() {
  const [mode, setMode] = useState<AuthMode>("login");

  return (
    <Screen>
      <ScrollArea>
        <Title>
          졸업까지D-
          <br />
          {mode === "login" ? (
            <TightLine>에 돌아오신걸 환영해요!</TightLine>
          ) : (
            "는 처음이신가요?"
          )}
        </Title>

        {mode === "signup" ? (
          <Subtitle>
            <p>처음이라면 회원가입을 진행해주세요</p>
            <p>
              처음이 아니라면?{" "}
              <InlineLink type="button" onClick={() => setMode("login")}>
                로그인하러가기
              </InlineLink>
            </p>
          </Subtitle>
        ) : null}

        {mode === "login" ? (
          <LoginForm onSwitch={() => setMode("signup")} />
        ) : (
          <SignupForm />
        )}

        <LegalLinks>
          <LegalLink href="/terms">이용약관</LegalLink>
          <Dot aria-hidden="true">|</Dot>
          <LegalLink href="/privacy">개인정보처리방침</LegalLink>
        </LegalLinks>
      </ScrollArea>
      <BottomNav />
    </Screen>
  );
}
