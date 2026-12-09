"use client";

import { useState } from "react";
import styled from "styled-components";
import { containsProfanity } from "@/lib/profanity";

type AddSchoolModalProps = {
  /** 검색어로 미리 채워질 학교 이름 */
  initialName: string;
  submitting: boolean;
  onSubmit: (input: { name: string; address: string }) => void;
  onClose: () => void;
};

const Overlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 22px;
  background: rgba(8, 9, 13, 0.6);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
`;

const Card = styled.div`
  width: 100%;
  max-width: 340px;
  padding: 22px 24px 24px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 20px;
  font-weight: 400;
  letter-spacing: -0.02em;
`;

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 18px;
`;

const FieldLabel = styled.span`
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 15px;
  font-weight: 400;
  letter-spacing: -0.02em;
`;

const FieldInput = styled.input`
  height: 42px;
  padding: 0 14px;
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.02em;

  &::placeholder {
    color: ${({ theme }) => theme.colors.muted2};
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.accent};
  }
`;

const Hint = styled.p`
  margin-top: 4px;
  color: ${({ theme }) => theme.colors.muted3};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  font-weight: 500;
  line-height: 1.5;
`;

const FieldError = styled.p`
  margin-top: 4px;
  color: ${({ theme }) => theme.colors.pink};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  font-weight: 500;
  line-height: 1.5;
`;

const ButtonRow = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 24px;
`;

const CancelButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  height: 48px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 14px;
  background: transparent;
  color: ${({ theme }) => theme.colors.muted};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 15px;
`;

const SubmitButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 2;
  height: 48px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 15px;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export function AddSchoolModal({
  initialName,
  submitting,
  onSubmit,
  onClose,
}: AddSchoolModalProps) {
  const [name, setName] = useState(initialName);
  const [address, setAddress] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);

  const canSubmit =
    name.trim().length > 0 && address.trim().length > 0 && !submitting;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;

    // 학교 이름 욕설 검사 (데이터 레이어에서도 한 번 더 검사한다)
    if (containsProfanity(name)) {
      setNameError("학교 이름에 욕설을 사용할 수 없어요");
      return;
    }
    setNameError(null);
    onSubmit({ name, address });
  };

  return (
    <Overlay role="dialog" aria-modal="true" aria-label="새 학교 추가">
      <Card>
        <Title>새 학교 추가</Title>

        <form onSubmit={handleSubmit}>
          <Field>
            <FieldLabel>학교 이름</FieldLabel>
            <FieldInput
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (nameError) setNameError(null);
              }}
              placeholder="학교 이름을 입력해주세요"
              spellCheck={false}
              autoFocus
            />
            {nameError ? <FieldError>{nameError}</FieldError> : null}
          </Field>
          <Field>
            <FieldLabel>주소</FieldLabel>
            <FieldInput
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="예: 부산광역시 강서구 범방로 42"
            />
            <Hint>
              주소로 지도 위치를 찾습니다. 도로명 주소를 자세히 입력해주세요.
            </Hint>
          </Field>

          <ButtonRow>
            <CancelButton type="button" onClick={onClose}>
              취소
            </CancelButton>
            <SubmitButton type="submit" disabled={!canSubmit}>
              {submitting ? "추가 중.." : "학교 추가"}
            </SubmitButton>
          </ButtonRow>
        </form>
      </Card>
    </Overlay>
  );
}
