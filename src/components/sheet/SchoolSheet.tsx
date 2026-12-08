"use client";

import { useState } from "react";
import styled from "styled-components";
import { useToast } from "@/components/ToastProvider";
import { useData } from "@/lib/data";
import { useSession } from "@/lib/session";
import type { Memory, School } from "@/lib/types";
import { AlbumDetailView } from "./AlbumDetailView";
import { AlbumGrid } from "./AlbumGrid";
import { LoginPromptOverlay } from "./LoginPromptOverlay";
import { ReportSheet } from "./ReportSheet";
import { SheetHeader } from "./SheetHeader";
import { UploadView } from "./UploadView";

export type SheetMode = "album" | "upload" | "detail";

type SchoolSheetProps = {
  school: School;
  mode: SheetMode;
  memories: Memory[];
  loading: boolean;
  detailIndex: number;
  onClose: () => void;
  onOpenUpload: () => void;
  onSelectMemory: (index: number) => void;
  onChangeDetail: (index: number) => void;
};

const SheetSection = styled.section`
  position: absolute;
  top: 37.3%;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 25;
  overflow: clip;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-bottom: 0;
  border-radius: 26px 26px 0 0;
  background: ${({ theme }) => theme.colors.glass};
  box-shadow: 0 -18px 50px rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(7px);
  -webkit-backdrop-filter: blur(7px);
`;

const Handle = styled.div`
  position: absolute;
  top: 12px;
  left: 50%;
  width: 36.1%;
  max-width: 156px;
  min-width: 120px;
  height: 5px;
  border-radius: 99px;
  background: #d3d3d3;
  transform: translateX(-50%);
`;

const SheetBody = styled.div<{ $detail?: boolean }>`
  position: absolute;
  top: ${({ $detail }) => ($detail ? "45px" : "56px")};
  right: 0;
  bottom: 0;
  left: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-bottom: 104px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

export function SchoolSheet({
  school,
  mode,
  memories,
  loading,
  detailIndex,
  onClose,
  onOpenUpload,
  onSelectMemory,
  onChangeDetail,
}: SchoolSheetProps) {
  const { user } = useSession();
  const { toggleLike } = useData();
  const { showToast } = useToast();
  const [reportOpen, setReportOpen] = useState(false);
  const canUpload = Boolean(user);
  const currentMemory = detailIndex >= 0 && detailIndex < memories.length ? memories[detailIndex] : undefined;

  const showAlbum = mode === "album";
  const showUpload = mode === "upload";
  const showDetail = mode === "detail" && !!currentMemory;

  return (
    <SheetSection
      role="dialog"
      aria-modal="false"
      aria-label={`${school.name} 사진첩`}
    >
      <Handle aria-hidden="true" />

      <SheetHeader
        school={school}
        showAddButton={showAlbum}
        onAdd={onOpenUpload}
      />

      {showAlbum ? (
        <SheetBody>
          <AlbumGrid
            memories={memories}
            loading={loading}
            onSelect={onSelectMemory}
          />
        </SheetBody>
      ) : null}

      {showUpload ? (
        <UploadView
          canUpload={canUpload}
          schoolId={school.id}
          onDone={onClose}
        />
      ) : null}

      {showDetail ? (
        <SheetBody $detail>
          <AlbumDetailView
            memory={currentMemory}
            totalCount={memories.length}
            detailIndex={detailIndex}
            onChange={onChangeDetail}
            likedByMe={currentMemory?.likedByMe ?? false}
            likeCount={currentMemory?.likeCount ?? 0}
            onToggleLike={() => {
              if (!currentMemory) return;
              if (!user) {
                showToast("로그인이 필요해요");
                return;
              }
              toggleLike(currentMemory).catch((error) => {
                console.error("[gradmap/like]", error);
                showToast("좋아요에 실패했어요 — 잠시 후 다시 시도해주세요");
              });
            }}
            onReport={() => {
              if (!currentMemory) return;
              if (!user) {
                showToast("로그인이 필요해요");
                return;
              }
              setReportOpen(true);
            }}
          />
        </SheetBody>
      ) : null}

      {showUpload && !canUpload ? <LoginPromptOverlay /> : null}

      {reportOpen && currentMemory ? (
        <ReportSheet
          memory={currentMemory}
          school={school}
          onClose={() => setReportOpen(false)}
        />
      ) : null}
    </SheetSection>
  );
}
