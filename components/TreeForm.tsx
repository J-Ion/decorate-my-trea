"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { saveMyTree } from "@/app/actions";
import TreeScene, { themeBackground, type SceneOrnament, type SceneSeason } from "@/components/TreeScene";
import { pairedTreeColor, THEMES, TREE_COLORS, USER_THEME_IDS, type ThemeId } from "@/lib/constants";

const MAX_NAME = 20; // saveMyTree·DB check와 같은 길이

/**
 * 트리 만들기(/create)·수정하기(/me/style) 공용: 이름 → 미리보기 → 배경 + 트리 색 짝 (spec.md 3장·4.7·5.1, F12).
 * 디자인에서 확정한 4가지 짝만 고른다. 수정할 때 새로 고르지 않으면 저장된 색·테마를 그대로 둔다
 */
export default function TreeForm({ mode, initialName, initialColor, initialTheme, ornaments, season }: {
  mode: "create" | "edit";
  initialName: string;
  initialColor: string | null;
  initialTheme: string;
  ornaments: SceneOrnament[];
  season: SceneSeason;
}) {
  const [state, action, pending] = useActionState(saveMyTree, undefined);
  const [name, setName] = useState(initialName.slice(0, MAX_NAME));
  // 저장된 값이 지금의 짝이면 그 짝, 예전 조합이면 null (고르기 전에는 바꾸지 않는다)
  const savedPair = USER_THEME_IDS.find((id) => id === initialTheme && (!initialColor || initialColor === pairedTreeColor(id))) ?? null;
  const [picked, setPicked] = useState<ThemeId | null>(savedPair);
  const theme = picked ?? initialTheme;
  const color = picked ? pairedTreeColor(picked) : initialColor;
  const isCreate = mode === "create";
  const shownName = name.trim() || "포닉스";

  return (
    <form action={action} className="flex flex-col gap-5">
      {picked && (
        <>
          <input type="hidden" name="tree_color" value={pairedTreeColor(picked)} />
          <input type="hidden" name="theme" value={picked} />
        </>
      )}

      {state?.error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-slate-800">
          <p className="text-sm font-bold text-red-700">저장하지 못했어요</p>
          <p className="text-sm">{state.error}</p>
        </div>
      )}

      <div>
        <h1 className="font-display text-3xl">{isCreate ? "내 트리 만들기" : "내 트리 수정하기"}</h1>
        {isCreate && <p className="mt-1 text-[15px] opacity-85">이름을 적고 트리 색과 배경을 골라 주세요.</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="owner_name" className="text-sm font-bold">트리 이름</label>
        <div className="flex items-center gap-2">
          <input
            id="owner_name" name="owner_name" required maxLength={MAX_NAME} value={name}
            onChange={(e) => setName(e.target.value)} placeholder="예: 포닉스" aria-describedby="owner_name-help"
            className="min-h-13 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 focus:border-[#c8102e]"
          />
          <span className="shrink-0 text-[15px]">님의 트리</span>
        </div>
        <div id="owner_name-help" className="flex justify-between text-xs opacity-80">
          <span>친구들에게 보이는 이름이에요</span>
          <span className="tabular-nums">{name.length} / {MAX_NAME}</span>
        </div>
      </div>

      <section aria-label="미리보기" className="relative overflow-hidden rounded-2xl text-center" style={themeBackground(theme)}>
        <p className="font-display pt-3 text-xl">{shownName}님의 트리</p>
        {/* 미리보기 안의 별·포닉스·장식은 누르거나 Tab으로 가지 않게 inert (spec.md 3장) */}
        <div inert className="pointer-events-none mx-auto max-w-[240px]" aria-hidden>
          <TreeScene theme={theme} treeColor={color} ornaments={ornaments} season={season} lockedIcons />
        </div>
      </section>

      {!savedPair && (
        <div className="rounded-lg bg-white/10 px-3 py-2.5 text-sm leading-5">
          <p>지금 내 트리의 색은 이제 고를 수 없는 조합이에요. 아래에서 새로 골라 저장하면 예전 색으로 되돌릴 수 없어요. 고르지 않으면 지금 색 그대로예요.</p>
          {picked && (
            <button type="button" onClick={() => setPicked(null)} className="min-h-11 font-bold underline">지금 색 그대로 두기</button>
          )}
        </div>
      )}

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-base font-bold">배경과 트리 색</legend>
        <div className="grid grid-cols-2 gap-2">
          {USER_THEME_IDS.map((id) => (
            <button
              key={id} type="button" onClick={() => setPicked(id)} aria-pressed={picked === id}
              className={`flex min-h-24 flex-col gap-1.5 rounded-xl bg-white p-2 text-left ${picked === id ? "outline-3 outline-[#c8102e]" : ""}`}
            >
              <span className="flex h-13 items-center justify-center rounded-lg" style={{ background: THEMES[id].bg }}>
                <span className="size-8 rounded-full border border-white/40" style={{ background: TREE_COLORS[pairedTreeColor(id)].tree[1] }} />
              </span>
              <span className="text-[14px] font-bold text-slate-900">{THEMES[id].name} 배경 · {TREE_COLORS[pairedTreeColor(id)].name} 트리</span>
            </button>
          ))}
        </div>
      </fieldset>

      {isCreate ? (
        <div className="flex flex-col gap-2.5">
          <button className="btn btn-primary w-full text-lg" disabled={pending}>{pending ? "만드는 중…" : "🎄 트리 만들기"}</button>
          <p className="text-center text-sm opacity-80">색과 테마는 나중에 &lsquo;내 트리 수정하기&rsquo;에서 바꿀 수 있어요</p>
        </div>
      ) : (
        <div className="grid grid-cols-[1fr_2fr] gap-2">
          <Link href="/me" className="btn btn-ghost w-full">취소</Link>
          <button className="btn btn-primary w-full" disabled={pending}>{pending ? "저장하는 중…" : "저장하기"}</button>
        </div>
      )}
    </form>
  );
}
