"use client";
import { useActionState } from "react";
import { adminCreateSpecialTree } from "@/app/actions";
import { DEPARTMENTS } from "@/lib/constants";

// 교수님 트리만 만든다 (특별 트리는 화면에서 만들지 않음, spec.md 3장)
export default function AdminCreateForm() {
  const [state, action, pending] = useActionState(adminCreateSpecialTree, undefined);
  const val = (name: string, initial = "") => state?.values[name] ?? initial; // 실패하면 보낸 값으로 다시 채운다
  const input = "min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-[15px] text-slate-900";
  const label = "text-sm font-bold";
  return (
    // 실패할 때마다 보낸 값이 바뀌면 폼을 새로 그린다: <select>는 처음 그릴 때의 defaultValue로만 되돌아가서,
    // key 없이는 action 뒤 폼 초기화가 테마·학과를 칠판·선택 안 함으로 되돌린다
    <form key={JSON.stringify(state?.values ?? null)} action={action} className="flex flex-col gap-2">
      <input type="hidden" name="kind" value="professor" />
      {state?.error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-3 py-2.5 text-sm text-red-700">{state.error}</div>
      )}
      {/* 성공하면 adminCreateSpecialTree 가 /admin?tab=list&toast=created 로 이동하므로 여기서는 오류만 보여 준다 */}

      <label htmlFor="t-title" className={label}>트리 이름</label>
      <input id="t-title" name="title" defaultValue={val("title")} required maxLength={30} placeholder="OO 교수님께 드리는 트리" className={input} />
      <label htmlFor="t-owner" className={`${label} mt-1`}>주인 이름</label>
      <input id="t-owner" name="owner_name" defaultValue={val("owner_name")} required maxLength={20} placeholder="예: OO 교수님" className={input} />
      <label htmlFor="t-desc" className={`${label} mt-1`}>설명</label>
      <textarea id="t-desc" name="description" defaultValue={val("description")} maxLength={200} placeholder="홈 카드에 보이는 한 줄 설명" className={`${input} min-h-22 py-2.5`} />
      <div className="mt-1 grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="t-theme" className={label}>테마</label>
          <select id="t-theme" name="theme" defaultValue={val("theme", "chalkboard")} className={input}>
            <option value="chalkboard">칠판</option>
            <option value="classic">기본</option>
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="t-dept" className={label}>학과</label>
          <select id="t-dept" name="department" defaultValue={val("department")} className={input}>
            <option value="">선택 안 함</option>
            {DEPARTMENTS.filter((d) => !d.retired).map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
      </div>
      {/* 교수님 열람 인증 메일 (S22, spec.md 4.6): 열람 링크 + 이 메일로 인증해야 편지가 열린다. 관리자만 본다 */}
      <label htmlFor="t-email" className={`${label} mt-1`}>교수님 학교 메일</label>
      <input id="t-email" name="reader_email" type="email" defaultValue={val("reader_email")} maxLength={254}
        autoComplete="off" placeholder="예: prof@postech.ac.kr" aria-describedby="t-email-help" className={input} />
      <p id="t-email-help" className="text-xs text-slate-500">교수님이 이 메일로 인증해야 열람 링크로 편지를 읽을 수 있어요. 나중에 목록에서 넣어도 돼요.</p>

      <button className="btn btn-primary mt-3 w-full" disabled={pending}>{pending ? "만드는 중…" : "만들기"}</button>
    </form>
  );
}
