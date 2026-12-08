"use client";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { requestProfessorTree } from "@/app/actions";
import { DEPARTMENTS } from "@/lib/constants";

// /professors "찾는 교수님이 없나요?" 요청 카드 (S23, spec.md 3장 "학생 → 교수님" 5번, 4.6).
// 로그인한 학생만, 12/16까지, 이름·학과 모두 필수(학과로 동명이인을 가린다). 요청한 이름·요청 수는 학생 화면 어디에도 보이지 않는다 (관리자만 본다).
// 검색 결과가 없으면 검색어를 이름 칸에 미리 넣는다 (학생이 이름 칸을 고친 뒤에는 덮어쓰지 않는다).

const input = "min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900";

export default function ProfessorRequestForm({ isLoggedIn, suggestedName = "" }: { isLoggedIn: boolean; suggestedName?: string }) {
  const [state, action, pending] = useActionState(requestProfessorTree, undefined);
  const [name, setName] = useState(suggestedName);
  const [edited, setEdited] = useState(false);
  const [department, setDepartment] = useState("");
  useEffect(() => { if (!edited) setName(suggestedName); }, [suggestedName, edited]);
  const done = state !== undefined && "ok" in state;
  // 보낸 뒤 다른 교수님을 또 요청할 수 있게 칸을 비운다
  useEffect(() => {
    if (!done) return;
    setName("");
    setDepartment("");
    setEdited(true);
  }, [done, state]);

  return (
    <section aria-labelledby="prof-req-title" className="card mt-6 flex flex-col gap-2.5 px-4 py-4 text-ink">
      <h2 id="prof-req-title" className="font-display text-lg">찾는 교수님이 없나요?</h2>
      <p className="text-sm leading-6 text-ink-muted">
        트리를 열어 주셨으면 하는 교수님 성함을 알려 주세요. 많이 요청된 교수님께 운영진이 여쭤보고, 허락하시면 트리가 열려요.
        요청은 <b className="text-ink">12월 16일</b>까지 받고, 누가 요청했는지는 공개되지 않아요.
      </p>
      {!isLoggedIn ? (
        <Link href="/login?next=%2Fprofessors" className="btn btn-primary w-full">로그인하고 요청하기</Link>
      ) : (
        <form action={action} className="flex flex-col gap-2">
          <label htmlFor="req-name" className="text-sm font-bold">교수님 성함</label>
          <input
            id="req-name" name="name" required maxLength={24} value={name}
            onChange={(e) => { setName(e.target.value); setEdited(true); }}
            placeholder="예: 김OO" autoComplete="off" className={input}
          />
          <label htmlFor="req-dept" className="text-sm font-bold">학과</label>
          <select id="req-dept" name="department" required value={department} onChange={(e) => setDepartment(e.target.value)} className={input}>
            <option value="" disabled>학과를 골라 주세요</option>
            {DEPARTMENTS.filter((d) => !d.retired).map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <button className="btn btn-primary mt-1 w-full" disabled={pending || !name.trim() || !department}>{pending ? "보내는 중…" : "요청하기"}</button>
        </form>
      )}
      <p role="status" className={`text-center text-sm font-bold ${done ? "text-ink" : "text-red-700"}`}>
        {done ? "요청했어요! 교수님이 허락하시면 트리가 열려요 🎄" : state && "error" in state ? state.error : ""}
      </p>
    </section>
  );
}
