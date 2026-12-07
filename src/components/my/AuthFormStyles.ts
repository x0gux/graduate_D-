"use client";

import styled from "styled-components";

export const AuthForm = styled.form`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

export const AuthCard = styled.div<{ $variant: "login" | "signup" }>`
  width: clamp(296px, 80.7%, 380px);
  max-width: calc(100% - 40px);
  margin-top: ${({ $variant }) => ($variant === "login" ? "136px" : "30px")};
  padding: ${({ $variant }) =>
    $variant === "login" ? "22px 24px 24px" : "16px 24px 32px"};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.surface};
`;

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  height: 50px;
  margin-bottom: 28px;

  &:last-child {
    margin-bottom: 0;
  }
`;

export const FieldLabel = styled.span`
  display: block;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 20px;
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 24px;
`;

export const FieldInput = styled.input`
  width: 100%;
  height: 26px;
  padding: 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.02em;
  transition: border-color 140ms ease;

  &::placeholder {
    color: ${({ theme }) => theme.colors.muted2};
  }

  &:focus {
    border-bottom-color: ${({ theme }) => theme.colors.accent};
  }
`;

const BaseAuthButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: clamp(296px, 80.7%, 380px);
  max-width: calc(100% - 40px);
  height: 57px;
  margin-top: 29px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 20px;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 20px;
  font-weight: 400;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.colors.text};
  transition:
    filter 140ms ease,
    background 140ms ease;
`;

export const PrimaryButton = styled(BaseAuthButton)<{ $compactTop?: boolean }>`
  margin-top: ${({ $compactTop }) => ($compactTop ? "24px" : "29px")};
  background: ${({ theme }) => theme.colors.accent};

  &:hover {
    filter: brightness(1.04);
  }
`;

export const SecondaryButton = styled(BaseAuthButton)`
  background: ${({ theme }) => theme.colors.surface};

  &:hover {
    background: #1a1b20;
  }
`;
