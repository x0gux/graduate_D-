"use client";

import { useMemo, useState } from "react";
import styled from "styled-components";
import { BottomNav } from "@/components/BottomNav";
import { ActiveSchoolCard } from "@/components/home/ActiveSchoolCard";
import { AddSchoolModal } from "@/components/home/AddSchoolModal";
import { HomeTopBar, type SchoolFilter } from "@/components/home/HomeTopBar";
import type { MapAnchor } from "@/components/home/LeafletMap";
import { LockedSchoolCard } from "@/components/home/LockedSchoolCard";
import { MapBackground } from "@/components/home/MapBackground";
import { SearchResults } from "@/components/home/SearchResults";
import { SchoolSheet, type SheetMode } from "@/components/sheet/SchoolSheet";
import { useToast } from "@/components/ToastProvider";
import { useData } from "@/lib/data";
import { useSession } from "@/lib/session";
import { searchSchools } from "@/lib/search";
import type { School } from "@/lib/types";
import { shareSchool } from "@/lib/share";

const HomeMain = styled.main`
  position: absolute;
  inset: 0;
  overflow: clip;
  background: ${({ theme }) => theme.colors.bg};
`;

const SrOnlyHeading = styled.h1`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  padding: 0;
  border: 0;
  margin: -1px;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
`;

export default function HomePage() {
  const { user } = useSession();
  const { schools, memories, loading, requestOpen, createSchool } = useData();
  const { showToast } = useToast();

  const [filter, setFilter] = useState<SchoolFilter>("전체");
  const [query, setQuery] = useState("");
  const [selectedSchoolId, setSelectedSchoolId] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<MapAnchor | null>(null);
  const [mode, setMode] = useState<SheetMode | "idle">("idle");
  const [detailIndex, setDetailIndex] = useState(0);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addingSchool, setAddingSchool] = useState(false);

  const mapSchools = useMemo(
    () => schools.filter((school) => school.showOnMap),
    [schools],
  );

  const visibleSchools = useMemo(
    () =>
      mapSchools.filter(
        (school) => filter === "전체" || filter === school.kind,
      ),
    [mapSchools, filter],
  );

  const searchResults = useMemo(
    () => searchSchools(schools, query),
    [schools, query],
  );

  const selectedSchool = useMemo(
    () => schools.find((s) => s.id === selectedSchoolId) ?? null,
    [schools, selectedSchoolId],
  );

  const schoolMemories = useMemo(
    () => memories.filter((m) => m.schoolId === selectedSchoolId),
    [memories, selectedSchoolId],
  );

  /** 이 학교에 기여한 서로 다른 사용자 수 */
  const participants = useMemo(
    () => new Set(schoolMemories.map((memory) => memory.posterUid)).size,
    [schoolMemories],
  );

  const clearSelection = () => {
    setSelectedSchoolId(null);
    setAnchor(null);
    setMode("idle");
  };

  const closeAll = () => {
    clearSelection();
    setQuery("");
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    // 타이핑 중에는 검색어를 유지하고 선택만 해제한다
    clearSelection();
  };

  const handleFilterChange = (nextFilter: SchoolFilter) => {
    setFilter(nextFilter);
    closeAll();
  };

  const selectSchool = (school: School) => {
    setSelectedSchoolId(school.id);
    setMode("idle");
  };

  const handleShare = async (school: School) => {
    const outcome = await shareSchool(school);
    if (outcome === "copied") {
      showToast("링크를 복사했어요");
    } else if (outcome === "canceled") {
      showToast("공유를 취소했어요");
    }
  };

  const handleRequest = async (school: School) => {
    if (!user) {
      showToast("로그인이 필요해요");
      return;
    }
    try {
      const result = await requestOpen(school);
      if (result === "already") {
        showToast("이미 오픈 요청을 보냈어요");
        return;
      }
      if (result === "full") {
        showToast("이미 오픈 요청이 가득 찼어요");
        return;
      }
      showToast(
        result === "opened"
          ? "오픈 요청이 가득 찼어요 — 학교가 열렸어요!"
          : "오픈 요청을 보냈어요",
      );
    } catch (error) {
      console.error("[gradmap/open-request]", error);
      showToast("요청에 실패했어요 — 잠시 후 다시 시도해주세요");
    }
  };

  const handleAddSchool = async ({
    name,
    address,
  }: {
    name: string;
    address: string;
  }) => {
    setAddingSchool(true);
    try {
      // 주소 → 좌표 지오코딩 후 학교 생성
      const geoResponse = await fetch(
        `/api/geocode?q=${encodeURIComponent(address)}`,
      );
      const geo = (await geoResponse.json()) as {
        lat?: number;
        lng?: number;
        error?: string;
      };
      const lat = typeof geo.lat === "number" ? geo.lat : null;
      const lng = typeof geo.lng === "number" ? geo.lng : null;
      if (!geoResponse.ok || lat === null || lng === null) {
        throw new Error(geo.error ?? "주소를 찾을 수 없어요");
      }

      const schoolId = await createSchool({
        name,
        address,
        lat,
        lng,
      });

      setAddModalOpen(false);
      setQuery("");
      setSelectedSchoolId(schoolId);
      setMode("idle");
      showToast("학교가 추가되었어요");
    } catch (error) {
      console.error("[gradmap/add-school]", error);
      showToast(
        error instanceof Error && error.message.length < 60
          ? error.message
          : "학교 추가에 실패했어요 — 잠시 후 다시 시도해주세요",
      );
    } finally {
      setAddingSchool(false);
    }
  };

  return (
    <HomeMain>
      <SrOnlyHeading>졸업까지D- 홈</SrOnlyHeading>

      <MapBackground
        schools={visibleSchools}
        selectedSchoolId={selectedSchool?.id ?? null}
        onSelectSchool={selectSchool}
        onMapClick={closeAll}
        onAnchorChange={setAnchor}
      />

      <HomeTopBar
        query={query}
        filter={filter}
        onQueryChange={handleQueryChange}
        onFilterChange={handleFilterChange}
      />

      {query.trim() && !selectedSchoolId && !addModalOpen ? (
        <SearchResults
          query={query}
          results={searchResults}
          onSelect={(school) => {
            selectSchool(school);
            setQuery("");
          }}
          onAdd={() => setAddModalOpen(true)}
        />
      ) : null}

      {addModalOpen ? (
        <AddSchoolModal
          initialName={query.trim()}
          submitting={addingSchool}
          onSubmit={handleAddSchool}
          onClose={() => setAddModalOpen(false)}
        />
      ) : null}

      {selectedSchool?.isOpen && mode === "idle" ? (
        <ActiveSchoolCard
          school={selectedSchool}
          participants={participants}
          anchor={anchor}
          onOpen={() => setMode("album")}
          onShare={handleShare}
        />
      ) : null}

      {selectedSchool && !selectedSchool.isOpen ? (
        <LockedSchoolCard
          school={selectedSchool}
          anchor={anchor}
          onRequest={handleRequest}
          onOpenUpload={() => setMode("upload")}
        />
      ) : null}

      {selectedSchool && mode !== "idle" ? (
        <SchoolSheet
          school={selectedSchool}
          mode={mode}
          memories={schoolMemories}
          loading={loading}
          detailIndex={detailIndex}
          onClose={() => setMode("idle")}
          onOpenUpload={() => setMode("upload")}
          onSelectMemory={(index) => {
            setDetailIndex(index);
            setMode("detail");
          }}
          onChangeDetail={setDetailIndex}
        />
      ) : null}

      <BottomNav />
    </HomeMain>
  );
}
