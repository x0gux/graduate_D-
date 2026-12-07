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
} from "./AuthFormStyles";

export function SignupForm() {
  const { signup } = useSession();
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !id.trim() || !pw || !pwConfirm) {
      showToast("모든 항목을 입력해주세요");
      return;
    }
    if (pw !== pwConfirm) {
      showToast("비밀번호가 일치하지 않아요");
      return;
    }

    setSubmitting(true);
    try {
      // users 컬렉션에 사용자이름/ID/PW(해시) 저장 후 바로 로그인
      await signup({ nickname: name, loginId: id, pw });
    } catch (error) {
      console.error("[gradmap/signup]", error);
      showToast(
        error instanceof Error && error.message.length < 60
          ? error.message
          : "회원가입에 실패했어요 — 잠시 후 다시 시도해주세요",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthForm onSubmit={submit}>
      <AuthCard $variant="signup">
        <Field>
          <FieldLabel>사용자 이름</FieldLabel>
          <FieldInput
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="사용자 이름을 입력해주세요"
            autoComplete="nickname"
          />
        </Field>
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
            placeholder="비밀번호를 입력해주세요"
            autoComplete="new-password"
          />
        </Field>
        <Field>
          <FieldLabel>PW를 한번 더 입력해주세요</FieldLabel>
          <FieldInput
            type="password"
            value={pwConfirm}
            onChange={(event) => setPwConfirm(event.target.value)}
            placeholder="비밀번호를 한번 더 입력해주세요"
            autoComplete="new-password"
          />
        </Field>
      </AuthCard>

      <PrimaryButton type="submit" $compactTop disabled={submitting}>
        {submitting ? "가입 중.." : "회원가입"}
      </PrimaryButton>
    </AuthForm>
  );
}
