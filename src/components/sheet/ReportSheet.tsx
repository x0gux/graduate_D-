"use client";

import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { useState } from "react";
import styled from "styled-components";
import { useToast } from "@/components/ToastProvider";
import { firestore } from "@/lib/firebase";
import { useSession } from "@/lib/session";
import { REPORT_REASONS, type Memory, type School } from "@/lib/types";

type ReportSheetProps = {
  memory: Memory;
  school: School;
  onClose: () => void;
};

const Overlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 45;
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

const Sub = styled.p`
  margin-top: 6px;
  color: ${({ theme }) => theme.colors.muted2};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.5;
`;

const ReasonList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
`;

const ReasonChip = styled.button<{ $selected: boolean }>`
  display: flex;
  align-items: center;
  height: 34px;
  padding: 0 13px;
  border: 1px solid
    ${({ theme, $selected }) =>
      $selected ? theme.colors.accent : theme.colors.line};
  border-radius: 999px;
  background: ${({ $selected }) =>
    $selected ? "rgba(250, 142, 59, 0.14)" : "rgba(255, 255, 255, 0.04)"};
  color: ${({ theme, $selected }) =>
    $selected ? theme.colors.accent : theme.colors.muted};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.02em;
  transition:
    border-color 140ms ease,
    background 140ms ease;
`;

const DetailInput = styled.textarea`
  width: 100%;
  height: 76px;
  margin-top: 16px;
  padding: 10px 14px;
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.5;
  resize: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.muted2};
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.accent};
    outline: none;
  }
`;

const Hint = styled.p`
  margin-top: 10px;
  color: ${({ theme }) => theme.colors.muted3};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  font-weight: 500;
  line-height: 1.5;
`;

const ButtonRow = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 20px;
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

export function ReportSheet({ memory, school, onClose }: ReportSheetProps) {
  const { user, uid } = useSession();
  const { showToast } = useToast();
  const [reason, setReason] = useState<string | null>(null);
  const [detail, setDetail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canSubmit =
    reason !== null &&
    (reason !== "기타" || detail.trim().length > 0) &&
    !submitting;

  const submit = async () => {
    if (!user || !uid) {
      showToast("로그인이 필요해요");
      return;
    }

    setSubmitting(true);
    try {
      // 신고 문서 ID: {memoryId}__{uid} — 한 명당 한 사진 1회만 신고 가능
      const reportRef = doc(firestore, "reports", `${memory.id}__${uid}`);
      if ((await getDoc(reportRef)).exists()) {
        showToast("이미 신고한 사진이에요");
        onClose();
        return;
      }

      await setDoc(reportRef, {
        memoryId: memory.id,
        memorySrc: memory.src,
        memoryCaption: memory.caption,
        memoryContributor: memory.contributor,
        memoryPosterUid: memory.posterUid,
        schoolId: school.id,
        schoolName: school.name,
        reason,
        detail: detail.trim(),
        uid,
        reporterNickname: user.nickname,
        status: "pending",
        handledAction: null,
        createdAt: serverTimestamp(),
        handledAt: null,
      });

      showToast("신고가 접수되었어요 — 관리자 확인 후 처리돼요");
      onClose();
    } catch (error) {
      console.error("[gradmap/report]", error);
      showToast("신고에 실패했어요 — 잠시 후 다시 시도해주세요");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Overlay role="dialog" aria-modal="true" aria-label="사진 신고">
      <Card>
        <Title>사진 신고</Title>
        <Sub>
          신고 사유를 선택해주세요. 신고 내역은 관리자가 확인 후
          <br />
          사진 삭제 등의 조치를 진행해요.
        </Sub>

        <ReasonList>
          {REPORT_REASONS.map((item) => (
            <ReasonChip
              key={item}
              type="button"
              $selected={reason === item}
              aria-pressed={reason === item}
              onClick={() => setReason(item)}
            >
              {item}
            </ReasonChip>
          ))}
        </ReasonList>

        <DetailInput
          value={detail}
          onChange={(event) => setDetail(event.target.value)}
          placeholder={
            reason === "기타"
              ? "신고 사유를 자세히 입력해주세요"
              : "상세 내용을 입력해주세요 (선택)"
          }
          maxLength={300}
        />
        <Hint>
          접수된 신고는 관리자 페이지에서 관리돼요. 허위 신고는 서비스 이용에
          제재가 있을 수 있어요.
        </Hint>

        <ButtonRow>
          <CancelButton type="button" onClick={onClose}>
            취소
          </CancelButton>
          <SubmitButton type="button" disabled={!canSubmit} onClick={submit}>
            {submitting ? "신고 중.." : "신고하기"}
          </SubmitButton>
        </ButtonRow>
      </Card>
    </Overlay>
  );
}
