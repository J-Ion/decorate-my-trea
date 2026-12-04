import TreeScene, { treeArt, type SceneOrnament, type SceneSeason } from "@/components/TreeScene";
import { SITE_NAME, SITE_URL, THEMES } from "@/lib/constants";
import { TOTAL_BULBS } from "@/lib/season";

type Props = {
  title: string;
  theme: string;
  treeColor?: string | null;
  /** 지금 보고 있는 트리(페이지)의 장식 */
  ornaments: SceneOrnament[];
  /** 트리 전체 편지 수 */
  count: number;
  /** D-day·공개 여부는 서버가 정한 이 값만 쓴다 (클라이언트 시계로 판단하지 않음) */
  season: SceneSeason & { started: boolean };
};

// 작은 눈 점 두 겹 (D9 시안의 간격)
const SNOW_DOTS =
  "radial-gradient(circle at 38px 44px, rgba(255,248,236,.42) 1px, transparent 1.5px) 0 0 / 60px 60px, " +
  "radial-gradient(circle at 7px 23px, rgba(255,248,236,.24) .9px, transparent 1.4px) 0 0 / 37px 37px";

const ORANGE = "#f6a700";
const line = "absolute inset-x-[22px] flex items-center justify-center whitespace-nowrap leading-none";

/** 제목 글자 폭 어림 (한글 = 1). 재지 않고 크기를 정해 캡처 때마다 같은 배치가 나온다 */
function titleUnits(title: string) {
  return Array.from(title).reduce((n, ch) => n + (ch === " " ? 0.35 : ch.charCodeAt(0) < 0x250 ? 0.62 : 1), 0);
}

/**
 * 인스타 스토리용 이미지 (C7, 360×640 을 3배로 찍어 1080×1920). 배치는 docs/d9/README.md.
 * 요소마다 세로 자리를 고정해 제목이 두 줄이 되거나 글꼴이 바뀌어도 트리가 밀리지 않는다.
 * 꼭 보일 글은 인스타 화면 UI가 덮지 않는 y 64~544 안에 둔다. ShareButtons 가 저장할 때만 화면 밖에 그린다.
 */
export default function StoryCard({ title, theme, treeColor, ornaments, count, season }: Props) {
  const th = THEMES[treeArt(theme).theme]; // 트리 화면 배경과 같게 (예전 테마는 artAs, themeBackground 와 같은 규칙)
  const units = titleUnits(title);
  const titleStyle = units <= 11
    ? { fontSize: 30, lineHeight: "36px" }
    : units <= 24
      ? { fontSize: 22, lineHeight: "24px", wordBreak: "keep-all" as const }
      : { fontSize: 20, lineHeight: "24px" };

  return (
    <div
      className="relative h-[640px] w-[360px] overflow-hidden text-center font-sans"
      style={{ background: `${SNOW_DOTS}, ${th.bg}`, color: th.text === "#fff" ? "#fff8ec" : th.text }}
    >
      <div className={`${line} top-[64px] h-[25px] !justify-between`}>
        <span className="flex items-center gap-2 text-[13px]">
          <svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 1.5 4.6 6h1.6L3.4 10h1.8L2 14.2h12L10.8 10h1.8L9.8 6h1.6L8 1.5ZM8 14.2v2.4" />
          </svg>
          {SITE_NAME}
        </span>
        <span className="relative flex h-[25px] items-center px-[11px] text-[12px]">
          <span className="absolute inset-0 rounded-full border border-current opacity-60" />
          {season.revealed ? "편지 오픈!" : `D-${season.daysLeft}`}
        </span>
      </div>

      <div className="absolute inset-x-[22px] top-[93px] flex h-[48px] items-center justify-center">
        <p className="font-display line-clamp-2 max-h-[48px] min-w-0 [overflow-wrap:anywhere]" style={titleStyle}>{title}</p>
      </div>
      <div className="absolute left-[136px] top-[143px] h-[4px] w-[88px] rounded-full" style={{ background: ORANGE }} />

      <p className={`${line} top-[157px] h-[26px] !items-baseline text-[15px] !leading-[26px]`}>
        <b className="font-display text-[21px] font-normal" style={{ color: ORANGE }}>{count}</b>개의 편지가 달렸어요
      </p>
      <p className={`${line} top-[187px] h-[18px] text-[12px] opacity-85`}>
        {season.revealed ? "메리 크리스마스! 모든 전구가 켜졌어요"
          : season.started ? `전구 ${season.bulbsOn}/${TOTAL_BULBS}개 켜짐 · 크리스마스까지 매일 켜져요`
          : "12월 7일부터 트리에 불이 하나씩 켜져요"}
      </p>

      <div className="absolute left-[55px] top-[209px] h-[308px] w-[250px]">
        <TreeScene still theme={theme} treeColor={treeColor} ornaments={ornaments} season={season} />
      </div>

      <p className={`${line} top-[525px] h-[18px] text-[13px]`}>
        {season.revealed ? "모든 편지가 열렸어요" : "편지는 12월 25일 0시에 열려요"}
      </p>
      <p className={`${line} bottom-[28px] h-[14px] text-[11px] opacity-55`}>{SITE_NAME} · {new URL(SITE_URL).host}</p>
    </div>
  );
}
