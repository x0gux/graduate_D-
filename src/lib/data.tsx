"use client";

import {
  addDoc,
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type DocumentData,
} from "firebase/firestore";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useToast } from "@/components/ToastProvider";
import { firestore } from "./firebase";
import { useSession } from "./session";
import type { Memory, School, SchoolKind } from "./types";
import { COLLECT_GOAL, OPEN_REQUEST_GOAL } from "./types";

type DataState = {
  schools: School[];
  memories: Memory[];
  likedMemories: Memory[];
  postedMemories: Memory[];
  /** userStats/{uid}.contribution — 내가 기여한 사진 수 */
  contribution: number;
  /** Firestore 최초 구독 로딩 중 여부 */
  loading: boolean;
  addMemory: (input: {
    schoolId: string;
    src: string;
    thumb: string;
    caption: string;
  }) => Promise<void>;
  /** 검색으로 새 학교 추가 (오픈 대기 상태로 생성, 지도에 핀 표시) */
  createSchool: (input: {
    name: string;
    address: string;
    lat: number;
    lng: number;
  }) => Promise<string>;
  /**
   * 오픈 요청: schools.openRequests 를 트랜잭션으로 1 증가.
   * 목표치에 도달하면 학교가 자동으로 오픈된다.
   */
  requestOpen: (school: School) => Promise<"sent" | "opened" | "full" | "already">;
  /**
   * 좋아요 토글: likes/{memoryId}__{uid} 문서 생성/삭제 + memories.likeCount 동기화.
   * MY > 좋아요를 누른 사진 목록은 likes 구독으로 자동 반영된다.
   */
  toggleLike: (memory: Memory) => Promise<void>;
};

const DataContext = createContext<DataState | null>(null);

const EMPTY_SET = new Set<string>();

function toSchool(id: string, data: DocumentData): School {
  return {
    id,
    name: data.name ?? "",
    kind: data.kind ?? "고등학교",
    address: data.address ?? "",
    isOpen: data.isOpen ?? false,
    lat: data.lat ?? 36.5,
    lng: data.lng ?? 127.8,
    showOnMap: data.showOnMap ?? false,
    collectRate: data.collectRate ?? 0,
    collected: data.collected ?? 0,
    total: data.total ?? 0,
    participants: data.participants ?? 0,
    hearts: data.hearts ?? 0,
    memoryCount: data.memoryCount ?? 0,
    openRequests: data.openRequests ?? 0,
    openGoal: data.openGoal ?? null,
  };
}

export function DataProvider({ children }: { children: ReactNode }) {
  const { user, uid, setSchoolId } = useSession();
  const { showToast } = useToast();

  const [schoolDocs, setSchoolDocs] = useState<School[] | null>(null);
  const [memoryDocs, setMemoryDocs] = useState<DocumentData[] | null>(null);
  // 로그아웃 시 이전 사용자의 값이 새는 것을 막기 위해 uid와 함께 보관한다
  const [likesState, setLikesState] = useState<{
    uid: string;
    ids: Set<string>;
  } | null>(null);
  const [statsState, setStatsState] = useState<{
    uid: string;
    contribution: number;
  } | null>(null);

  // 구독 에러는 세 구독이 동시에 실패할 수 있으므로 토스트는 1회만
  const errorToastShown = useRef(false);
  const toastRef = useRef(showToast);
  useEffect(() => {
    toastRef.current = showToast;
  });

  const handleError = useCallback((error: unknown) => {
    console.error("[gradmap/firestore]", error);
    if (!errorToastShown.current) {
      errorToastShown.current = true;
      toastRef.current("데이터를 불러오지 못했어요 — 잠시 후 다시 시도해주세요");
    }
  }, []);

  useEffect(() => {
    return onSnapshot(collection(firestore, "schools"), (snap) => {
      setSchoolDocs(snap.docs.map((d) => toSchool(d.id, d.data())));
    }, handleError);
  }, [handleError]);

  useEffect(() => {
    return onSnapshot(
      query(collection(firestore, "memories"), orderBy("createdAt", "asc")),
      (snap) => {
        setMemoryDocs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      handleError,
    );
  }, [handleError]);

  useEffect(() => {
    if (!uid) return;

    const unsubLikes = onSnapshot(
      query(collection(firestore, "likes"), where("uid", "==", uid)),
      (snap) => {
        setLikesState({
          uid,
          ids: new Set(snap.docs.map((d) => d.data().memoryId as string)),
        });
      },
      handleError,
    );
    const unsubStats = onSnapshot(
      doc(firestore, "userStats", uid),
      (snap) => {
        const value = snap.data()?.contribution;
        setStatsState({
          uid,
          contribution: typeof value === "number" ? value : 0,
        });
      },
      handleError,
    );

    return () => {
      unsubLikes();
      unsubStats();
    };
  }, [uid, handleError]);

  const likedIds = uid && likesState?.uid === uid ? likesState.ids : EMPTY_SET;
  const contribution =
    uid && statsState?.uid === uid ? statsState.contribution : 0;

  const memories = useMemo<Memory[]>(() => {
    return (memoryDocs ?? []).map((m) => ({
      id: m.id,
      schoolId: m.schoolId ?? "",
      src: m.src ?? "",
      thumb: m.thumb ?? m.src ?? "",
      caption: m.caption ?? "",
      contributor: m.contributor ?? "",
      posterUid: m.posterUid ?? "",
      likeCount: m.likeCount ?? 0,
      likedByMe: likedIds.has(m.id),
      postedByMe: Boolean(user && m.posterUid === uid),
    }));
  }, [memoryDocs, likedIds, user, uid]);

  const schools = useMemo(() => schoolDocs ?? [], [schoolDocs]);

  const likedMemories = useMemo(
    () => memories.filter((m) => m.likedByMe),
    [memories],
  );

  const postedMemories = useMemo(
    () => memories.filter((m) => m.postedByMe),
    [memories],
  );

  const addMemory = useCallback(
    async ({
      schoolId,
      src,
      thumb,
      caption,
    }: {
      schoolId: string;
      src: string;
      thumb: string;
      caption: string;
    }) => {
      if (!user || !uid) throw new Error("로그인이 필요합니다");

      await addDoc(collection(firestore, "memories"), {
        schoolId,
        src,
        thumb,
        caption: caption.trim(),
        contributor: user.nickname,
        posterUid: uid,
        likeCount: 0,
        createdAt: serverTimestamp(),
      });

      // 학교 집계: 쌓인 추억 +1, 수집 +1, 수집률 = 수집/100장(상수) — 100%에서 캡
      await runTransaction(firestore, async (tx) => {
        const schoolRef = doc(firestore, "schools", schoolId);
        const snapshot = await tx.get(schoolRef);
        if (!snapshot.exists()) return;
        const data = snapshot.data();
        const collected = (data.collected ?? 0) + 1;
        tx.update(schoolRef, {
          collected,
          collectRate: Math.min(collected, COLLECT_GOAL),
          memoryCount: (data.memoryCount ?? 0) + 1,
        });
      });

      // 기여 1건 = 내 기여도 +1 (userStats/{uid} 문서가 없으면 생성)
      await setDoc(
        doc(firestore, "userStats", uid),
        { contribution: increment(1) },
        { merge: true },
      );

      // 업로드 시트 문구: "기여 후 내 학교로 지정되며 바꿀수없어요"
      if (!user.schoolId) {
        setSchoolId(schoolId);
      }
    },
    [user, uid, setSchoolId],
  );

  const createSchool = useCallback(
    async ({
      name,
      address,
      lat,
      lng,
    }: {
      name: string;
      address: string;
      lat: number;
      lng: number;
    }) => {
      const trimmedName = name.trim();
      const kind: SchoolKind = trimmedName.includes("초등학교")
        ? "초등학교"
        : trimmedName.includes("중학교")
          ? "중학교"
          : "고등학교";

      // 새 학교는 오픈 대기 상태(0/20)로 생성되고 지도에 핀이 표시된다
      const reference = await addDoc(collection(firestore, "schools"), {
        name: trimmedName,
        address: address.trim(),
        kind,
        lat,
        lng,
        isOpen: false,
        showOnMap: true,
        collectRate: 0,
        collected: 0,
        total: COLLECT_GOAL,
        participants: 0,
        hearts: 0,
        memoryCount: 0,
        openRequests: 0,
        openGoal: OPEN_REQUEST_GOAL,
        requestedBy: [],
        createdAt: serverTimestamp(),
      });
      return reference.id;
    },
    [],
  );

  const requestOpen = useCallback(
    async (school: School): Promise<"sent" | "opened" | "full" | "already"> => {
      if (!uid) throw new Error("로그인이 필요합니다");
      const ref = doc(firestore, "schools", school.id);
      return runTransaction(firestore, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) throw new Error("학교를 찾을 수 없어요");
        const data = snap.data();
        const requestedBy: string[] = data.requestedBy ?? [];
        // 학교당 1명 1회만 요청 가능 (새로고침해도 Firestore에 기록되어 유지됨)
        if (requestedBy.includes(uid)) return "already" as const;
        const current = data.openRequests ?? 0;
        // 목표치는 무조건 3으로 고정 (문서 값과 무관)
        const goal = OPEN_REQUEST_GOAL;
        if (current >= goal) return "full" as const;

        const next = current + 1;
        // 목표치 도달 = 학교 오픈
        tx.update(
          ref,
          next >= goal
            ? {
                openRequests: next,
                isOpen: true,
                requestedBy: [...requestedBy, uid],
              }
            : { openRequests: next, requestedBy: [...requestedBy, uid] },
        );
        return (next >= goal ? "opened" : "sent") as "opened" | "sent";
      });
    },
    [uid],
  );

  const toggleLike = useCallback(
    async (memory: Memory) => {
      if (!uid) throw new Error("로그인이 필요합니다");

      const likeRef = doc(firestore, "likes", `${memory.id}__${uid}`);
      const memoryRef = doc(firestore, "memories", memory.id);
      const batch = writeBatch(firestore);

      if (memory.likedByMe) {
        // 좋아요 취소
        batch.delete(likeRef);
        batch.update(memoryRef, { likeCount: increment(-1) });
      } else {
        // 좋아요
        batch.set(likeRef, {
          memoryId: memory.id,
          uid,
          createdAt: serverTimestamp(),
        });
        batch.update(memoryRef, { likeCount: increment(1) });
      }
      await batch.commit();
    },
    [uid],
  );

  const value = useMemo<DataState>(
    () => ({
      schools,
      memories,
      likedMemories,
      postedMemories,
      contribution,
      loading: schoolDocs === null || memoryDocs === null,
      addMemory,
      createSchool,
      requestOpen,
      toggleLike,
    }),
    [
      schools,
      memories,
      likedMemories,
      postedMemories,
      contribution,
      schoolDocs,
      memoryDocs,
      addMemory,
      createSchool,
      requestOpen,
      toggleLike,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used inside DataProvider");
  }
  return context;
}
