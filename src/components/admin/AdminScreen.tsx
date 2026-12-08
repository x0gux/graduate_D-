"use client";

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { BottomNav } from "@/components/BottomNav";
import { useToast } from "@/components/ToastProvider";
import { firestore } from "@/lib/firebase";
import type { Report, ReportStatus } from "@/lib/types";
import { COLLECT_GOAL } from "@/lib/types";

type StatusFilter = "전체" | "처리 대기" | "처리 완료";

const FILTERS: StatusFilter[] = ["전체", "처리 대기", "처리 완료"];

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

const Header = styled.header`
  padding: 43px 16px 0;
`;

const Title = styled.h1`
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(30px, 9vw, 38px);
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.2;
`;

const TitleAccent = styled.span`
  color: ${({ theme }) => theme.colors.accent};
`;

const Subtitle = styled.p`
  margin-top: 8px;
  color: ${({ theme }) => theme.colors.muted2};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.5;
`;

const StatRow = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 20px;
  padding: 0 16px;
`;

const StatCard = styled.div<{ $pending?: boolean }>`
  flex: 1;
  padding: 14px 16px;
  border: 1px solid
    ${({ theme, $pending }) =>
      $pending ? "rgba(250, 142, 59, 0.4)" : theme.colors.border};
  border-radius: 16px;
  background: ${({ theme }) => theme.colors.surface};
`;

const StatValue = styled.strong<{ $pending?: boolean }>`
  display: block;
  color: ${({ theme, $pending }) =>
    $pending ? theme.colors.accent : theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 24px;
  font-weight: 400;
`;

const StatLabel = styled.span`
  display: block;
  margin-top: 2px;
  color: ${({ theme }) => theme.colors.muted2};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  font-weight: 500;
`;

const FilterRow = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 18px;
  padding: 0 16px;
`;

const FilterChip = styled.button<{ $active: boolean }>`
  height: 34px;
  padding: 0 14px;
  border: 1px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.accent : theme.colors.line};
  border-radius: 999px;
  background: ${({ $active }) =>
    $active ? "rgba(250, 142, 59, 0.14)" : "transparent"};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.accent : theme.colors.muted};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.02em;
`;

const ReportList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px 16px 0;
`;

const ReportCard = styled.li`
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.surface};
`;

const CardTop = styled.div`
  display: flex;
  gap: 12px;
  padding: 14px 14px 0;
`;

const Thumbnail = styled.img`
  flex-shrink: 0;
  width: 84px;
  height: 84px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.line};
  object-fit: cover;
  background: rgba(32, 32, 32, 0.5);
`;

const Meta = styled.div`
  min-width: 0;
  flex: 1;
`;

const MetaTop = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const StatusBadge = styled.span<{ $pending: boolean }>`
  flex-shrink: 0;
  padding: 3px 8px;
  border-radius: 999px;
  background: ${({ $pending }) =>
    $pending ? "rgba(250, 142, 59, 0.16)" : "rgba(255, 255, 255, 0.08)"};
  color: ${({ $pending }) => ($pending ? "#fa8e3b" : "rgba(255,255,255,0.7)")};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 10px;
  font-weight: 700;
  letter-spacing: -0.02em;
`;

const SchoolName = styled.strong`
  overflow: hidden;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 15px;
  font-weight: 400;
  letter-spacing: -0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const ReasonLine = styled.p`
  margin-top: 5px;
  color: ${({ theme }) => theme.colors.accent};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 700;
  letter-spacing: -0.02em;
`;

const CaptionLine = styled.p`
  margin-top: 4px;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.muted2};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  word-break: keep-all;
`;

const SubLine = styled.p`
  margin-top: 4px;
  color: ${({ theme }) => theme.colors.muted3};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  font-weight: 500;
  letter-spacing: -0.01em;
`;

const DetailBox = styled.p`
  margin: 12px 14px 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  color: ${({ theme }) => theme.colors.text70};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.5;
  word-break: keep-all;
`;

const HandledLine = styled.p`
  margin: 12px 14px 0;
  color: ${({ theme }) => theme.colors.muted3};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  font-weight: 500;
  letter-spacing: -0.01em;
`;

const ButtonRow = styled.div`
  display: flex;
  gap: 8px;
  padding: 14px 14px 14px;
`;

const CardButton = styled.button<{ $danger?: boolean; $ghost?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  height: 40px;
  border: 1px solid
    ${({ theme, $danger, $ghost }) =>
      $danger ? "rgba(255, 94, 122, 0.45)" : $ghost ? theme.colors.border : "transparent"};
  border-radius: 12px;
  background: ${({ $danger, $ghost }) =>
    $danger ? "rgba(255, 94, 122, 0.12)" : $ghost ? "transparent" : "rgba(250, 142, 59, 0.9)"};
  color: ${({ $ghost }) => ($ghost ? "#b8b8b8" : "#ffffff")};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 14px;
  font-weight: 400;
  letter-spacing: -0.01em;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const EmptyState = styled.p`
  padding: 60px 16px 0;
  color: ${({ theme }) => theme.colors.empty};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  font-weight: 500;
  text-align: center;
`;

function formatDateTime(date: Date | null): string {
  if (!date) return "—";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toTimestamp(value: unknown): Date | null {
  if (value && typeof value === "object" && "toDate" in value) {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

function toReport(id: string, data: Record<string, unknown>): Report {
  return {
    id,
    memoryId: (data.memoryId as string) ?? "",
    memorySrc: (data.memorySrc as string) ?? "",
    memoryCaption: (data.memoryCaption as string) ?? "",
    memoryContributor: (data.memoryContributor as string) ?? "",
    memoryPosterUid: (data.memoryPosterUid as string) ?? "",
    schoolId: (data.schoolId as string) ?? "",
    schoolName: (data.schoolName as string) ?? "",
    reason: (data.reason as string) ?? "",
    detail: (data.detail as string) ?? "",
    uid: (data.uid as string) ?? "",
    reporterNickname: (data.reporterNickname as string) ?? "",
    status: (data.status as ReportStatus) ?? "pending",
    handledAction: (data.handledAction as Report["handledAction"]) ?? null,
    createdAt: toTimestamp(data.createdAt),
    handledAt: toTimestamp(data.handledAt),
  };
}

const ACTION_LABEL: Record<NonNullable<Report["handledAction"]>, string> = {
  removed: "사진 삭제 조치",
  dismissed: "신고 무시 처리",
};

export function AdminScreen() {
  const { showToast } = useToast();
  const [reports, setReports] = useState<Report[] | null>(null);
  const [filter, setFilter] = useState<StatusFilter>("전체");
  const [working, setWorking] = useState<string | null>(null);

  useEffect(() => {
    // 신고내역 실시간 구독 — 관리자 페이지에서만 사용하는 컬렉션
    return onSnapshot(
      query(collection(firestore, "reports"), orderBy("createdAt", "desc")),
      (snap) => {
        setReports(snap.docs.map((d) => toReport(d.id, d.data())));
      },
      (error) => {
        console.error("[gradmap/admin/reports]", error);
        setReports([]);
      },
    );
  }, []);

  const pendingCount = useMemo(
    () => reports?.filter((r) => r.status === "pending").length ?? 0,
    [reports],
  );
  const resolvedCount = useMemo(
    () => reports?.filter((r) => r.status === "resolved").length ?? 0,
    [reports],
  );

  const visibleReports = useMemo(() => {
    if (!reports) return [];
    if (filter === "처리 대기") {
      return reports.filter((r) => r.status === "pending");
    }
    if (filter === "처리 완료") {
      return reports.filter((r) => r.status === "resolved");
    }
    return reports;
  }, [reports, filter]);

  /** 신고 무시 — 상태만 처리 완료로 변경 */
  const dismissReport = async (report: Report) => {
    setWorking(report.id);
    try {
      await updateDoc(doc(firestore, "reports", report.id), {
        status: "resolved",
        handledAction: "dismissed",
        handledAt: serverTimestamp(),
      });
      showToast("신고를 무시 처리했어요");
    } catch (error) {
      console.error("[gradmap/admin/dismiss]", error);
      showToast("처리에 실패했어요 — 잠시 후 다시 시도해주세요");
    } finally {
      setWorking(null);
    }
  };

  /**
   * 사진 삭제 조치:
   * 1) memories 문서 삭제 + 학교 집계(수집/추억 수) 되돌리기
   * 2) 같은 사진의 대기 중 신고를 모두 '사진 삭제 조치'로 완료 처리
   * 3) 남은 좋아요 기록 정리
   */
  const removeReportedPhoto = async (report: Report) => {
    if (
      !window.confirm(
        "이 사진을 삭제할까요? 삭제된 사진은 복구할 수 없어요.",
      )
    ) {
      return;
    }

    setWorking(report.id);
    try {
      await runTransaction(firestore, async (tx) => {
        const memoryRef = doc(firestore, "memories", report.memoryId);
        tx.delete(memoryRef);

        const schoolRef = doc(firestore, "schools", report.schoolId);
        const snapshot = await tx.get(schoolRef);
        if (snapshot.exists()) {
          const data = snapshot.data();
          const collected = Math.max(0, (data.collected ?? 1) - 1);
          tx.update(schoolRef, {
            collected,
            collectRate: Math.min(collected, COLLECT_GOAL),
            memoryCount: Math.max(0, (data.memoryCount ?? 1) - 1),
          });
        }
      });

      // 같은 사진에 대한 대기 중 신고를 함께 완료 처리
      const related = (reports ?? []).filter(
        (r) => r.memoryId === report.memoryId && r.status === "pending",
      );
      for (const item of related) {
        await updateDoc(doc(firestore, "reports", item.id), {
          status: "resolved",
          handledAction: "removed",
          handledAt: serverTimestamp(),
        });
      }

      // 남은 좋아요 기록 정리 (클라이언트에서 memoryId로 필터링)
      const likesSnap = await getDocs(collection(firestore, "likes"));
      const orphanLikes = likesSnap.docs.filter(
        (d) => d.data().memoryId === report.memoryId,
      );
      if (orphanLikes.length > 0) {
        const batch = writeBatch(firestore);
        orphanLikes.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }

      showToast("사진을 삭제하고 신고를 처리했어요");
    } catch (error) {
      console.error("[gradmap/admin/remove]", error);
      showToast("삭제에 실패했어요 — 잠시 후 다시 시도해주세요");
    } finally {
      setWorking(null);
    }
  };

  /** 신고 기록 자체를 목록에서 삭제 */
  const deleteReport = async (report: Report) => {
    if (!window.confirm("이 신고 기록을 삭제할까요?")) return;

    setWorking(report.id);
    try {
      await deleteDoc(doc(firestore, "reports", report.id));
      showToast("신고 기록을 삭제했어요");
    } catch (error) {
      console.error("[gradmap/admin/delete-report]", error);
      showToast("삭제에 실패했어요 — 잠시 후 다시 시도해주세요");
    } finally {
      setWorking(null);
    }
  };

  return (
    <Screen>
      <ScrollArea>
        <Header>
          <Title>
            <TitleAccent>관리자</TitleAccent> 페이지
          </Title>
          <Subtitle>
            접수된 신고내역을 관리해요. 사진 삭제 또는 무시 처리를 할 수
            있어요.
          </Subtitle>
        </Header>

        <StatRow>
          <StatCard $pending>
            <StatValue $pending>{pendingCount}</StatValue>
            <StatLabel>처리 대기</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>{resolvedCount}</StatValue>
            <StatLabel>처리 완료</StatLabel>
          </StatCard>
        </StatRow>

        <FilterRow>
          {FILTERS.map((item) => (
            <FilterChip
              key={item}
              type="button"
              $active={filter === item}
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {item}
            </FilterChip>
          ))}
        </FilterRow>

        {reports === null ? null : visibleReports.length === 0 ? (
          <EmptyState>접수된 신고가 없어요</EmptyState>
        ) : (
          <ReportList>
            {visibleReports.map((report) => {
              const pending = report.status === "pending";
              return (
                <ReportCard key={report.id}>
                  <CardTop>
                    <Thumbnail
                      src={report.memorySrc}
                      alt={report.memoryCaption || "신고된 사진"}
                    />
                    <Meta>
                      <MetaTop>
                        <StatusBadge $pending={pending}>
                          {pending ? "처리 대기" : "처리 완료"}
                        </StatusBadge>
                        <SchoolName>{report.schoolName || "학교 정보 없음"}</SchoolName>
                      </MetaTop>
                      <ReasonLine>신고 사유 : {report.reason}</ReasonLine>
                      <CaptionLine>
                        {report.memoryCaption || "(문구 없음)"}
                      </CaptionLine>
                      <SubLine>
                        제공자 {report.memoryContributor} · 신고자{" "}
                        {report.reporterNickname} ·{" "}
                        {formatDateTime(report.createdAt)}
                      </SubLine>
                    </Meta>
                  </CardTop>

                  {report.detail ? (
                    <DetailBox>{report.detail}</DetailBox>
                  ) : null}

                  {pending ? (
                    <ButtonRow>
                      <CardButton
                        type="button"
                        $danger
                        disabled={working === report.id}
                        onClick={() => removeReportedPhoto(report)}
                      >
                        {working === report.id ? "처리 중.." : "사진 삭제"}
                      </CardButton>
                      <CardButton
                        type="button"
                        $ghost
                        disabled={working === report.id}
                        onClick={() => dismissReport(report)}
                      >
                        무시하고 처리
                      </CardButton>
                    </ButtonRow>
                  ) : (
                    <HandledLine>
                      처리 완료 ·{" "}
                      {report.handledAction
                        ? ACTION_LABEL[report.handledAction]
                        : "처리"}{" "}
                      · {formatDateTime(report.handledAt)}
                    </HandledLine>
                  )}

                  <ButtonRow>
                    <CardButton
                      type="button"
                      $ghost
                      disabled={working === report.id}
                      onClick={() => deleteReport(report)}
                    >
                      기록 삭제
                    </CardButton>
                  </ButtonRow>
                </ReportCard>
              );
            })}
          </ReportList>
        )}
      </ScrollArea>
      <BottomNav />
    </Screen>
  );
}
