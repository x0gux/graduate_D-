"use client";

import { useState } from "react";
import { useToast } from "@/components/ToastProvider";
import { useSession } from "@/lib/session";
import {
  AuthCard,
  AuthForm,
  Field,
  FieldInput,
  FieldLabel,
  PrimaryButton,
  SecondaryButton,
} from "./AuthFormStyles";

type LoginFormProps = {
  onSwitch: () => void;
};

export function LoginForm({ onSwitch }: LoginFormProps) {
  const { login } = useSession();
  const { showToast } = useToast();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id.trim() || !pw) {
      showToast("아이디와 비밀번호를 입력해주세요");
      return;
    }

    setSubmitting(true);
    try {
      // users 컬렉션에서 ID/PW(해시) 대조
      await login({ loginId: id, pw });
    } catch (error) {
      console.error("[gradmap/login]", error);
      showToast(
        error instanceof Error && error.message.length < 60
          ? error.message
          : "로그인에 실패했어요 — 잠시 후 다시 시도해주세요",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthForm onSubmit={submit}>
      <AuthCard $variant="login">
        <Field>
          <FieldLabel>ID</FieldLabel>
          <FieldInput
            value={id}
            onChange={(event) => setId(event.target.value)}
            placeholder="ID를 입력해주세요"
            autoComplete="username"
            spellCheck={false}
          />
        </Field>
        <Field>
          <FieldLabel>PW</FieldLabel>
          <FieldInput
            type="password"
            value={pw}
            onChange={(event) => setPw(event.target.value)}
            placeholder="PW를 입력해주세요"
            autoComplete="current-password"
          />
        </Field>
      </AuthCard>

      <PrimaryButton type="submit" disabled={submitting}>
        {submitting ? "로그인 중.." : "로그인"}
      </PrimaryButton>
      <SecondaryButton type="button" onClick={onSwitch}>
        회원가입하러가기
      </SecondaryButton>
    </AuthForm>
  );
}
