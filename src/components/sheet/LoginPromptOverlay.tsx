"use client";

import Link from "next/link";
import styled from "styled-components";

const Overlay = styled.div`
  position: absolute;
  top: 57px;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 5.6% 54px;
  background: rgba(22, 23, 27, 0.72);
  backdrop-filter: blur(2.5px);
  -webkit-backdrop-filter: blur(2.5px);
`;

const Title = styled.p`
  color: ${({ theme }) => theme.colors.accent};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(16px, 4.58vw, 18px);
  font-weight: 400;
  line-height: 1.35;
  text-align: center;
  word-break: keep-all;
`;

const Sub = styled.p`
  margin-top: 5px;
  color: #ffe4cf;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(13px, 3.82vw, 15px);
  font-weight: 400;
  line-height: 1.4;
  text-align: center;
  word-break: keep-all;
`;

const LoginButton = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 139px;
  height: 44px;
  margin-top: 22px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 20px;
  font-weight: 400;
`;

export function LoginPromptOverlay() {
  return (
    <Overlay>
      <Title>사진을 기여하려면 로그인을 진행해주세요!</Title>
      <Sub>기여 후 내 학교로 지정되며 바꿀수없어요</Sub>
      <LoginButton href="/my">로그인하러가기</LoginButton>
    </Overlay>
  );
}
