"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { saveTreeStyle } from "@/app/actions";
import TreeScene, { themeBackground, type SceneOrnament, type SceneSeason } from "@/components/TreeScene";
import { pairedTreeColor, selectableTheme, THEMES, TREE_COLORS, USER_THEME_IDS, type ThemeId } from "@/lib/constants";

// 배경 + 트리 색 짝 고르기 + 미리보기 (spec.md 4.7). 디자인에서 확정한 4가지 짝만 고르고, retired 테마는 artAs 로 바꿔 보여 준다
export default function TreeStyleForm({ initialColor, initialTheme, ornaments, season }: {
  initialColor: string | null;
  initialTheme: string;
  ornaments: SceneOrnament[];
  season: SceneSeason;
}) {
  const [state, action, pending] = useActionState(saveTreeStyle, undefined);
  const [theme, setTheme] = useState<ThemeId>(selectableTheme(initialTheme));
  const color = pairedTreeColor(theme);
  // 저장된 값이 지금의 짝에 없으면 저장할 때 바뀐다고 알려 준다 (예전 색은 다시 고를 수 없다)
  const oldStyle = selectableTheme(initialTheme) !== initialTheme || (!!initialColor && initialColor !== pairedTreeColor(initialTheme));

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="tree_color" value={color} />
      <input type="hidden" name="theme" value={theme} />

      {state?.error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-slate-800">
          <p className="text-sm font-bold text-red-700">저장하지 못했어요</p>
          <p className="text-sm">{state.error}</p>
        </div>
      )}

      <section aria-label="미리보기" className="relative overflow-hidden rounded-2xl" style={themeBackground(theme)}>
        <span className="absolute left-3 top-2.5 z-10 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-900">미리보기 · 장식은 그대로 보여요</span>
        {/* 미리보기 안의 별·포닉스·장식은 누르거나 Tab으로 가지 않게 inert (WriteForm 미리보기와 같음, spec.md 3장) */}
        <div inert className="pointer-events-none mx-auto max-w-[260px] pt-6" aria-hidden>
          <TreeScene theme={theme} treeColor={color} ornaments={ornaments} season={season} lockedIcons />
        </div>
      </section>

      {oldStyle && (
        <p className="rounded-lg bg-white/10 px-3 py-2.5 text-sm leading-5">
          지금 내 트리의 색은 이제 고를 수 없는 조합이에요. 저장하면 아래에서 고른 조합으로 바뀌고, 예전 색으로 되돌릴 수 없어요.
        </p>
      )}

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-base font-bold">배경과 트리 색</legend>
        <div className="grid grid-cols-2 gap-2">
          {USER_THEME_IDS.map((id) => (
            <button
              key={id} type="button" onClick={() => setTheme(id)} aria-pressed={theme === id}
              className={`flex min-h-24 flex-col gap-1.5 rounded-xl bg-white p-2 text-left ${theme === id ? "outline-3 outline-[#c8102e]" : ""}`}
            >
              <span className="flex h-13 items-center justify-center rounded-lg" style={{ background: THEMES[id].bg }}>
                <span className="size-8 rounded-full border border-white/40" style={{ background: TREE_COLORS[pairedTreeColor(id)].tree[1] }} />
              </span>
              <span className="text-[13px] font-bold text-slate-900">{THEMES[id].name} 배경 · {TREE_COLORS[pairedTreeColor(id)].name} 트리</span>
            </button>
          ))}
        </div>
      </fieldset>

      <p className="rounded-lg bg-white/10 px-3 py-2.5 text-xs leading-5 opacity-85">
        친구들이 내 트리 링크로 들어오면 이 색과 테마로 보여요.
      </p>

      <div className="grid grid-cols-[1fr_2fr] gap-2">
        <Link href="/me" className="btn btn-ghost w-full">취소</Link>
        <button className="btn btn-primary w-full" disabled={pending}>{pending ? "저장하는 중…" : "저장하기"}</button>
      </div>
    </form>
  );
}
