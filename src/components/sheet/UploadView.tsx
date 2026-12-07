"use client";

import { useRef, useState } from "react";
import styled from "styled-components";
import { useToast } from "@/components/ToastProvider";
import { fileToUploadBlob } from "@/lib/image";
import { useData } from "@/lib/data";

type UploadViewProps = {
  canUpload: boolean;
  /** 기여가 기록될 학교 (현재 열려 있는 사진첩의 학교) */
  schoolId: string;
  onDone: () => void;
};

const Body = styled.div`
  position: relative;
  height: calc(100% - 46px);
  overflow-y: auto;
  padding: 15px 5.1% 116px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const HiddenFileInput = styled.input`
  display: none;
`;

const Dropzone = styled.button<{ $hasPreview: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  height: 170px;
  overflow: hidden;
  border: 1px solid
    ${({ theme, $hasPreview }) =>
      $hasPreview ? "transparent" : theme.colors.border2};
  border-radius: 26px;
  background: transparent;
  text-align: center;

  &:disabled {
    cursor: default;
  }
`;

const PreviewImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const UploadIcon = styled.img`
  width: 15px;
  height: 15px;
  max-width: none;
`;

const DropzoneText = styled.span`
  color: ${({ theme }) => theme.colors.sub};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.02em;
`;

const ChangePhotoBadge = styled.span`
  position: absolute;
  bottom: 12px;
  left: 50%;
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.55);
  color: rgba(255, 255, 255, 0.9);
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  font-weight: 500;
  transform: translateX(-50%);
  backdrop-filter: blur(4px);
`;

const CaptionBox = styled.div`
  height: 122px;
  margin-top: 14px;
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.border2};
  border-radius: 26px;
`;

const CaptionTextarea = styled.textarea`
  width: 100%;
  height: 100%;
  padding: 50px 24px 18px;
  resize: none;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.5;
  text-align: center;

  &:disabled {
    cursor: default;
  }
`;

const SubmitButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 46px;
  margin-top: 14px;
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 18px;
  font-weight: 400;
  transition: opacity 140ms ease;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export function UploadView({ canUpload, schoolId, onDone }: UploadViewProps) {
  const { addMemory } = useData();
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const chooseFile = () => {
    if (!canUpload) return;
    fileRef.current?.click();
  };

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0];
    if (!nextFile) return;
    if (preview) URL.revokeObjectURL(preview);
    setFile(nextFile);
    setPreview(URL.createObjectURL(nextFile));
    event.target.value = "";
  };

  const reset = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setCaption("");
  };

  const submit = async () => {
    if (!file) {
      showToast("사진을 먼저 선택해주세요");
      return;
    }

    setSubmitting(true);
    try {
      // 1) 클라이언트 1차 최적화(축소 JPEG) → 2) 서버 라우트에서 Cloudinary 업로드
      const blob = await fileToUploadBlob(file);
      const formData = new FormData();
      formData.append("file", blob, "memory.jpg");

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json().catch(() => null)) as
        | { src?: string; thumb?: string; error?: string }
        | null;

      if (!response.ok || !payload?.src) {
        throw new Error(payload?.error ?? "업로드에 실패했어요");
      }

      // 3) 최적화된 CDN URL을 Firestore에 기록
      await addMemory({
        schoolId,
        src: payload.src,
        thumb: payload.thumb ?? payload.src,
        caption,
      });
      reset();
      showToast("사진이 기여되었어요");
      onDone();
    } catch (error) {
      console.error("[gradmap/upload]", error);
      showToast(
        error instanceof Error && error.message.length < 60
          ? error.message
          : "기여에 실패했어요 — 잠시 후 다시 시도해주세요",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Body>
      <HiddenFileInput
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        tabIndex={-1}
        aria-hidden="true"
      />
      <Dropzone
        type="button"
        $hasPreview={Boolean(preview)}
        onClick={chooseFile}
        disabled={!canUpload}
        aria-label="사진 업로드"
      >
        {preview ? (
          <>
            <PreviewImage src={preview} alt="업로드할 사진 미리보기" />
            <ChangePhotoBadge>사진 변경</ChangePhotoBadge>
          </>
        ) : (
          <>
            <UploadIcon src="/assets/icon-upload.svg" alt="" />
            <DropzoneText>사진을 업로드해주세요</DropzoneText>
          </>
        )}
      </Dropzone>

      <CaptionBox>
        <CaptionTextarea
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
          placeholder="간단한 설명을 적어주세요"
          maxLength={100}
          disabled={!canUpload}
          aria-label="사진 설명"
        />
      </CaptionBox>

      {canUpload ? (
        <SubmitButton
          type="button"
          onClick={submit}
          disabled={!preview || submitting}
        >
          {submitting ? "기여 중.." : "사진 기여하기"}
        </SubmitButton>
      ) : null}
    </Body>
  );
}
