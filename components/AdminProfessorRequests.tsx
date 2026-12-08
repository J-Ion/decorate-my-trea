import ConfirmSubmitButton from "@/components/ConfirmSubmitButton";
import { adminDeleteProfessorRequest, adminSetRequestStatus } from "@/app/actions";
import { DEPARTMENTS } from "@/lib/constants";
import type { ProfessorRequestRow, ProfessorRequestStatus } from "@/lib/data";

// /admin "요청" 탭 (S23, spec.md 4.6 · 5.1): 학생 요청을 이름 + 학과로 묶어 요청 수 많은 순 (학과가 다르면 다른 교수님).
// 이름마다 여쭤봄·거절·트리 만듦 표시와, 장난·비속어 요청 지우기. 표시한 이름(거절·트리 만듦)은 DB 가 아래로 보낸다.

const STATUS: Record<ProfessorRequestStatus, { label: string; chip: string }> = {
  asked: { label: "여쭤봄", chip: "bg-amber-100 text-amber-900" },
  declined: { label: "거절", chip: "bg-slate-200 text-slate-700" },
  created: { label: "트리 만듦", chip: "bg-emerald-100 text-emerald-900" },
};

const deptName = (id: string) => DEPARTMENTS.find((d) => d.id === id)?.name ?? id;

export default function AdminProfessorRequests({ requests, open }: { requests: ProfessorRequestRow[]; open: boolean }) {
  const total = requests.reduce((n, r) => n + r.request_count, 0);
  return (
    <>
      <p className="text-sm leading-6 opacity-85">
        학생들이 트리를 열어 달라고 요청한 교수님이에요. 요청 수와 이름은 관리자만 봐요.
        많이 요청된 교수님께 여쭤보고, 허락하시면 “트리 만들기” 탭에서 만든 뒤 “트리 만듦”으로 표시해 주세요.
      </p>
      <p className="text-sm opacity-85">
        {open ? "12월 16일까지 요청을 받는 중" : "요청 마감"} · 교수님 {requests.length}명 · 요청 {total}건
      </p>
      {requests.length === 0 && (
        <p className="rounded-xl border border-dashed border-white/40 p-4 text-center text-sm opacity-80">아직 요청이 없어요</p>
      )}
      {requests.map((r) => (
        <div key={`${r.name_key}/${r.department}`} className="card flex flex-col gap-2.5 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{r.name} 교수님</p>
              <p className="text-xs text-ink-muted">
                {[deptName(r.department), `마지막 요청 ${new Date(r.last_requested_at).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" })}`].join(" · ")}
              </p>
            </div>
            <span className="shrink-0 text-lg font-bold">{r.request_count}<span className="text-xs font-normal">명</span></span>
          </div>
          {r.status && (
            <span className={`w-max rounded-full px-2.5 py-1 text-xs ${STATUS[r.status].chip}`}>{STATUS[r.status].label}</span>
          )}
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(STATUS) as ProfessorRequestStatus[]).map((s) => (
              <form key={s} action={adminSetRequestStatus}>
                <input type="hidden" name="name_key" value={r.name_key} />
                <input type="hidden" name="department" value={r.department} />
                {/* 이미 그 표시면 다시 누를 때 표시를 지운다 */}
                <input type="hidden" name="status" value={r.status === s ? "" : s} />
                <button
                  aria-pressed={r.status === s}
                  className={`flex min-h-11 w-full items-center justify-center rounded-xl border text-sm font-bold ${r.status === s ? "border-ink bg-ink text-white" : "border-slate-300"}`}
                >
                  {STATUS[s].label}
                </button>
              </form>
            ))}
          </div>
          <form action={adminDeleteProfessorRequest} className="border-t border-slate-200 pt-2">
            <input type="hidden" name="name_key" value={r.name_key} />
            <input type="hidden" name="department" value={r.department} />
            <ConfirmSubmitButton
              confirm={`"${r.name}"(${deptName(r.department)}) 요청 ${r.request_count}건을 모두 지울까요? 장난·비속어 요청일 때만 지워 주세요. 되돌릴 수 없어요.`}
              pendingLabel="지우는 중…"
              className="flex min-h-11 w-full items-center justify-center rounded-xl text-sm text-red-700 underline underline-offset-4"
            >
              요청 지우기 (장난·비속어)
            </ConfirmSubmitButton>
          </form>
        </div>
      ))}
    </>
  );
}
