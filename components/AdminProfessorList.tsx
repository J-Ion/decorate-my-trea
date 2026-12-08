"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import AdminEditForm from "@/components/AdminEditForm";
import { rememberCard, takeRememberedCard } from "@/components/adminReturnCard";
import ConfirmSubmitButton from "@/components/ConfirmSubmitButton";
import ReadLinkBox from "@/components/ReadLinkBox";
import { adminIssueReadLink, adminSetReaderEmail, adminSetTreeOpen } from "@/app/actions";
import { DEPARTMENTS } from "@/lib/constants";
import type { AdminTreeRow } from "@/lib/data";

const deptName = (id: string | null) => DEPARTMENTS.find((d) => d.id === id)?.name ?? "";

// 버튼을 누르면 서버 액션이 /admin?tab=list&toast=… 로 보내 화면이 맨 위로 가고 검색어도 비워진다.
// 누른 카드와 검색어를 기억했다가(adminReturnCard.ts) 돌아오면 검색어를 되살리고 그 카드로 스크롤·포커스해 잠깐 강조한다
// (spec.md 3장 "교수님 트리 (관리자)"). 강조는 outline — .card 의 box-shadow 가 ring 유틸리티를 덮는다

export type AdminProfessor = AdminTreeRow & { readUrl: string | null };

/** /admin "교수님 목록" (spec.md 3장, 4.6, 5.1): 검색·요약, 카드마다 트리 보기·정보 수정·열람 링크, 맨 아래 트리 닫기/다시 열기 */
export default function AdminProfessorList({ professors }: { professors: AdminProfessor[] }) {
  const [query, setQuery] = useState("");
  // 정보 수정은 카드마다 따로 펼친다. 접어도 폼을 지우지 않아 입력한 값·오류가 남는다
  const [editing, setEditing] = useState<ReadonlySet<string>>(() => new Set());
  const [highlight, setHighlight] = useState<string | null>(null);
  const [returnTo, setReturnTo] = useState<string | null>(null);

  // professors 가 바뀔 때마다(= 서버 액션이 끝나 새 데이터를 받았을 때) 확인한다. 돌아오는 주소가 지금과 같으면
  // (같은 버튼을 연달아 누름: ?tab=list&toast=link_issued 두 번) 목록이 다시 마운트되지 않아 마운트 때만 보면 놓친다
  useEffect(() => {
    const r = takeRememberedCard();
    if (!r) return;
    setQuery(r.q);
    setReturnTo(r.id);
    // 저장에 성공해 돌아왔으니 그 카드의 수정 폼은 접는다 (실패하면 AdminEditForm 이 기억을 지워 여기 오지 않는다)
    if (r.edited) setEditing((prev) => {
      if (!prev.has(r.id)) return prev;
      const next = new Set(prev);
      next.delete(r.id);
      return next;
    });
  }, [professors]);
  // 검색어를 되살린 뒤 그려진 카드로 간다. 이름을 고쳐 검색에 안 걸리면 검색어를 비우고 다시 찾는다
  useEffect(() => {
    if (!returnTo) return;
    const el = document.getElementById(`prof-${returnTo}`);
    if (!el) {
      if (query) setQuery("");
      else setReturnTo(null);
      return;
    }
    setReturnTo(null);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    el.focus({ preventScroll: true });
    setHighlight(returnTo);
  }, [returnTo, query]);
  useEffect(() => {
    if (!highlight) return;
    const t = setTimeout(() => setHighlight(null), 2500);
    return () => clearTimeout(t);
  }, [highlight]);

  const q = query.trim();
  const searching = q.length > 0;
  const shown = searching
    ? professors.filter((t) => t.owner_name.includes(q) || t.title.includes(q) || deptName(t.department).includes(q))
    : professors;
  const closed = professors.filter((t) => !t.is_open).length;
  const noLink = professors.filter((t) => !t.read_key).length;
  const noEmail = professors.filter((t) => !t.reader_email).length;

  return (
    <>
      {professors.length > 0 && (
        <>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-prof-q" className="text-sm">교수님 찾기</label>
            <div className="flex min-h-12 items-center gap-2 rounded-xl bg-cream px-3 text-ink">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5b6b7a" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
              <input
                id="admin-prof-q" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="예: 김OO, 컴퓨터공학과" className="min-w-0 flex-1 bg-transparent text-base"
              />
            </div>
          </div>
          <p className="text-sm opacity-85">
            교수님 {professors.length}명 · 닫힘 {closed} · 링크 없음 {noLink} · 메일 없음 {noEmail}
          </p>
          {/* 검색 결과 수가 바뀌면 화면 낭독기로 알린다 */}
          <p className="sr-only" role="status">{searching ? `${shown.length}명 찾았어요` : ""}</p>
        </>
      )}

      {professors.length === 0 && (
        <p className="rounded-xl border border-dashed border-white/40 p-4 text-center text-sm opacity-80">아직 교수님 트리가 없어요</p>
      )}
      {searching && shown.length === 0 && (
        <p className="rounded-xl border border-dashed border-white/40 p-4 text-center text-sm leading-6 opacity-85">찾는 교수님이 없어요. 이름이나 학과를 다시 확인해 주세요.</p>
      )}

      {shown.map((t) => (
        <div
          key={t.id} id={`prof-${t.id}`} tabIndex={-1}
          onSubmit={(e) => rememberCard(t.id, query, (e.target as HTMLElement).closest(`#edit-${t.id}`) !== null)} // 카드 안 폼(닫기·열기·링크·정보 수정)이 실제로 제출될 때만 (확인 창에서 취소하면 제출되지 않는다)
          className={`card flex scroll-mt-4 flex-col gap-3 px-4 py-3.5 ${highlight === t.id ? "outline-solid outline-4 outline-offset-2 outline-postech-orange" : ""}`}
        >
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{t.owner_name}</p>
              <p className="truncate text-xs text-ink-muted">
                {[deptName(t.department), `편지 ${t.letter_count}통`].filter(Boolean).join(" · ")}
              </p>
            </div>
            {/* 닫힌 트리(철회, 또는 결정 전 허락 대기)만 표시한다 (spec.md 4.6) */}
            {!t.is_open && <span className="shrink-0 rounded-full bg-slate-200 px-2.5 py-1 text-xs text-ink">닫힘</span>}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {/* 닫힌 트리는 주인(만든 관리자)·관리자만 주소로 볼 수 있다 (spec.md 4.6) */}
            <Link href={`/t/${t.slug}`} className="flex min-h-11 items-center justify-center rounded-xl border border-slate-300 text-sm font-bold">트리 보기</Link>
            {/* 정보 수정: 0007 admin_update_special_tree (spec.md 3장) — 주소는 바꿀 수 없다 */}
            <button
              type="button" aria-expanded={editing.has(t.id)} aria-controls={`edit-${t.id}`}
              onClick={() => setEditing((prev) => {
                const next = new Set(prev);
                if (!next.delete(t.id)) next.add(t.id);
                return next;
              })}
              className="flex min-h-11 items-center justify-center rounded-xl border border-slate-300 text-sm font-bold"
            >
              {editing.has(t.id) ? "수정 닫기" : "정보 수정"}
            </button>
          </div>
          <div id={`edit-${t.id}`} hidden={!editing.has(t.id)} className="rounded-xl border border-slate-200 bg-white p-3">
            <AdminEditForm tree={t} />
          </div>

          {/* 교수님 비밀 열람 링크 (spec.md 4.6, T9) + 학교 메일 인증 (S22): 링크 + 이 메일로 인증해야 12/25 0시부터 편지가 열린다 */}
          <div className="flex flex-col gap-2 border-t border-slate-200 pt-3">
            <form action={adminSetReaderEmail} className="flex flex-col gap-1.5">
              <input type="hidden" name="tree_id" value={t.id} />
              <label htmlFor={`email-${t.id}`} className="text-xs font-bold text-slate-600">교수님 학교 메일 (열람 인증)</label>
              <div className="flex gap-2">
                <input
                  id={`email-${t.id}`} name="reader_email" type="email" defaultValue={t.reader_email ?? ""} maxLength={254}
                  autoComplete="off" placeholder="예: prof@postech.ac.kr"
                  className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
                />
                <ConfirmSubmitButton
                  confirm={`${t.owner_name} 열람 인증 메일을 저장할까요? 이 메일로 인증한 계정만 링크로 편지를 읽을 수 있어요.`}
                  pendingLabel="저장 중…" className="min-h-11 shrink-0 rounded-xl border border-slate-300 px-3 text-sm font-bold">
                  저장
                </ConfirmSubmitButton>
              </div>
              {!t.reader_email && <p className="text-xs font-bold leading-5 text-red-700">메일을 넣기 전에는 링크로 편지를 읽을 수 없어요.</p>}
            </form>
            <p className="text-xs font-bold text-slate-600">교수님 열람 링크</p>
            {t.readUrl ? (
              <>
                <ReadLinkBox url={t.readUrl} name={t.owner_name} />
                <form action={adminIssueReadLink}>
                  <input type="hidden" name="tree_id" value={t.id} />
                  <ConfirmSubmitButton
                    confirm={`${t.owner_name} 열람 링크를 다시 만들까요? 이전 링크는 더 이상 쓸 수 없어요.`}
                    pendingLabel="만드는 중…" className="flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-300 text-sm font-bold"
                  >
                    링크 다시 만들기
                  </ConfirmSubmitButton>
                </form>
                <p className="text-xs leading-5 text-slate-500">교수님은 이 링크를 열고 위 메일로 인증하면 12월 25일 0시부터 편지를 읽어요. 링크만으로는 편지가 열리지 않지만 교수님께만 보내 주세요. 다시 만들면 이전 링크는 못 써요.</p>
              </>
            ) : (
              <>
                <form action={adminIssueReadLink}>
                  <input type="hidden" name="tree_id" value={t.id} />
                  <ConfirmSubmitButton
                    confirm={`${t.owner_name} 열람 링크를 만들까요? 교수님이 링크를 열고 학교 메일로 인증하면 크리스마스에 편지를 읽을 수 있어요.`}
                    pendingLabel="만드는 중…" className="flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-300 text-sm font-bold"
                  >
                    열람 링크 만들기
                  </ConfirmSubmitButton>
                </form>
                <p className="text-xs leading-5 text-slate-500">교수님은 이 링크를 열고 학교 메일로 인증하면 12월 25일 0시부터 편지를 읽어요.</p>
              </>
            )}
          </div>

          {/* 허락 철회 = 트리 닫기, 실수로 닫았으면 다시 열기 (spec.md 4.6, admin_set_tree_open).
              자주 누르는 "트리 보기" 옆이 아니라 카드 맨 아래에 따로, 위험한 버튼은 빨간 글자로 (docs/review-admin-professor.md B3) */}
          <form action={adminSetTreeOpen} className="flex flex-col gap-1 border-t border-slate-200 pt-3">
            <input type="hidden" name="tree_id" value={t.id} />
            <input type="hidden" name="open" value={t.is_open ? "0" : "1"} />
            {t.is_open ? (
              <ConfirmSubmitButton
                confirm={`${t.owner_name} 트리를 닫을까요? 학생에게는 없는 트리가 되고 편지도 쓸 수 없어요. 달린 편지는 남고, 다시 열 수 있어요.`}
                pendingLabel="닫는 중…"
                className="flex min-h-11 w-full items-center justify-center rounded-xl text-sm text-red-700 underline underline-offset-4"
              >
                트리 닫기 (교수님이 철회하셨을 때)
              </ConfirmSubmitButton>
            ) : (
              <>
                <p className="text-xs leading-5 text-slate-600">닫힌 트리예요. 학생에게 보이지 않고 편지도 받지 않아요.</p>
                <ConfirmSubmitButton
                  confirm={`${t.owner_name} 트리를 다시 열까요? 학생들이 다시 편지를 쓸 수 있어요.`}
                  pendingLabel="여는 중…"
                  className="flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-300 text-sm font-bold"
                >
                  다시 열기
                </ConfirmSubmitButton>
              </>
            )}
          </form>
        </div>
      ))}
    </>
  );
}
