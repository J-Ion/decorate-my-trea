"use client";
import Link from "next/link";
import { useState } from "react";
import ProfessorRequestForm from "@/components/ProfessorRequestForm";
import { DEPARTMENTS } from "@/lib/constants";
import type { ProfessorRow } from "@/lib/data";

const deptName = (id: string | null) => DEPARTMENTS.find((d) => d.id === id)?.name ?? "";

/**
 * /professors 목록 (spec.md 3장 "학생 → 교수님", 4.6, 2026-12-03 결정): 열린 트리만(getProfessors()·list_professors 0012 가 걸러 넘김), 교수님 이름순(같으면 학과순), 검색.
 * 하트(관심) 버튼은 두지 않는다 — DB 값과 toggle_professor_like 함수는 남기고 실행 권한만 거뒀다 (0012). 검색은 받은 목록을 화면에서 거른다
 */
export default function ProfessorList({ professors, request }: {
  professors: ProfessorRow[];
  /** 교수님 트리 요청 카드 (S23). 요청 마감 뒤에는 페이지가 넘기지 않는다 */
  request?: { isLoggedIn: boolean };
}) {
  const [query, setQuery] = useState("");

  const q = query.trim();
  const searching = q.length > 0;
  const sorted = [...professors]
    .sort((a, b) => a.owner_name.localeCompare(b.owner_name, "ko") || deptName(a.department).localeCompare(deptName(b.department), "ko"));
  const shown = searching ? sorted.filter((p) => p.owner_name.includes(q) || deptName(p.department).includes(q)) : sorted;

  return (
    <>
      <div className="mt-5 flex flex-col gap-1.5">
        <label htmlFor="prof-q" className="text-sm">교수님 이름 검색</label>
        <div className="flex min-h-12 items-center gap-2 rounded-xl bg-cream px-3 text-ink">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5b6b7a" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input
            id="prof-q" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="예: 김OO, 컴퓨터공학과" className="min-w-0 flex-1 bg-transparent text-base"
          />
        </div>
      </div>

      <h2 className="font-display mt-6 text-xl">{searching ? "검색 결과" : "교수님 트리"}</h2>
      {/* 검색 결과 수가 바뀌면 화면 낭독기로 알린다 */}
      <p className="sr-only" role="status">{searching ? `${shown.length}명 찾았어요` : ""}</p>
      {shown.length === 0 && (
        <p className="mt-3 rounded-xl border border-dashed border-white/40 p-4 text-center text-sm leading-6 opacity-85">
          {searching
            ? <>찾는 교수님이 목록에 없어요.<br />{request ? "아래에서 트리를 열어 달라고 요청할 수 있어요." : "이름을 다시 확인해 주세요."}</>
            : "아직 열린 교수님 트리가 없어요"}
        </p>
      )}

      <ul className="mt-3 flex flex-col gap-2.5">
        {shown.map((p) => (
          <li key={p.id} className="card flex items-center gap-3 p-4 text-ink">
            <div className="min-w-0 flex-1">
              <p className="font-display truncate text-lg">{p.owner_name}</p>
              <p className="truncate text-xs text-ink-muted">{deptName(p.department)}</p>
            </div>
            <Link href={`/t/${p.slug}/write`} className="btn btn-primary shrink-0 !px-4 !py-2.5 text-sm" aria-label={`${p.owner_name} 트리 꾸미러 가기`}>
              트리 꾸미러 가기
            </Link>
          </li>
        ))}
      </ul>
      {request && <ProfessorRequestForm isLoggedIn={request.isLoggedIn} suggestedName={searching && shown.length === 0 ? q : ""} />}
    </>
  );
}
