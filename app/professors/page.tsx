import SiteLogo from "@/components/SiteLogo";
import ProfessorList from "@/components/ProfessorList";
import { getProfessors } from "@/lib/data";
import { OG_IMAGE, SITE_NAME } from "@/lib/constants";

export const dynamic = "force-dynamic";

const title = "교수님께 마음 전하기 · 포스텍 트리";
const description = "교수님 트리에 익명 감사 편지를 남겨요. 편지는 12월 25일 0시에 교수님께 전해져요.";
export const metadata = {
  title, description,
  // openGraph 를 정하면 루트 이미지가 빠지므로 다시 넣는다 (spec.md 5.1 "링크 미리보기")
  openGraph: { title, description, url: "/professors", siteName: SITE_NAME, locale: "ko_KR", type: "website", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE] },
};

// 교수님께 마음 전하기 (spec.md 3장 "학생 → 교수님", 4.6). 로그인 없이 쓰는 화면 — 하트는 2026-12-03에 뺐다
export default async function ProfessorsPage() {
  // 닫힌 트리(철회·허락 대기)는 이름도 브라우저로 보내지 않는다 (spec.md 4.6)
  const professors = (await getProfessors()).filter((p) => p.is_open && p.slug);

  return (
    <main className="min-h-dvh" style={{ background: "linear-gradient(#20372b, #2f4d3c)" }}>
      <header className="mx-auto flex h-14 max-w-md items-center px-4">
        <SiteLogo />
      </header>
      <div className="mx-auto max-w-md px-4 pb-10 pt-2">
        <h1 className="font-display text-3xl">교수님께 마음 전하기</h1>
        <p className="mt-2 text-[15px] leading-6 opacity-90">
          허락해 주신 교수님 트리에 익명 감사 편지를 남겨요. 편지는 12월 25일 0시에 교수님께 전해져요.
        </p>
        <ProfessorList professors={professors} />
      </div>
    </main>
  );
}
