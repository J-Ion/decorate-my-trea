import type { Metadata, Viewport } from "next";
import { Grandiflora_One } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { WebAnalytics } from "@/components/WebAnalytics";
import NavProgress from "@/components/NavProgress";
import { Suspense } from "react";

// 방문 수집은 환경변수가 있는 배포에서만 붙인다. 환경변수 없이 도는 QA 데모
// (spec.md 1.1 데모 배포)에서는 스크립트를 부르지 않는다. Preview 배포도 같이
// 수집되며(라이브러리가 NODE_ENV로 판단), 대시보드에서 환경별로 나눠 본다.
const SITE_DESCRIPTION = "친구의 트리에 익명 편지를 달아 주세요. 편지는 12월 25일 0시에 열려요.";

const analyticsOn = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${SITE_NAME} 🎄 크리스마스 트리를 꾸며주세요`,
  description: SITE_DESCRIPTION,
  // 이미지는 app/opengraph-image.jpg 한 장(D9 A안)을 Next.js 파일 규칙이 모든 페이지에 넣는다 (spec.md 5.1 "링크 미리보기", F2)
  openGraph: {
    title: `${SITE_NAME} 🎄`,
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    locale: "ko_KR",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: `${SITE_NAME} 🎄`, description: SITE_DESCRIPTION },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // maximumScale 은 두지 않는다: 핀치 확대를 막으면 저시력 사용자가 글자를 키울 수 없다 (WCAG 1.4.4)
  themeColor: "#0d1831",
};

// 글꼴 (spec.md 1.1, 6장 결정, F1): 본문 Grandiflora One, 제목 학교안심 별빛하늘 Bold. 둘 다 자체 호스팅.
// Grandiflora One 은 빌드할 때 내려받아 우리 도메인에서 서빙한다 (인앱 브라우저에서 외부 요청 없음).
// 한글 글리프는 unicode-range로 나뉜 파일이 필요할 때만 받아지므로 preload는 끈다.
// 굵기는 400 하나뿐이라 굵게 흉내 내지 않는다(globals.css font-synthesis-weight) — 강조는 제목 글꼴·크기로 한다.
const grandiflora = Grandiflora_One({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-grandiflora",
});

// 별빛하늘은 Google Fonts에 없어 완성형 2,350자로 줄인 파일(약 73KB, scripts/subset-font.py)을 둔다.
// 범위 밖 글자는 --font-display 다음 글꼴(Grandiflora One)로 보인다.
const byeolbit = localFont({
  src: "../public/fonts/hakgyoansim-byeolbichhaneul-b.woff2",
  weight: "700",
  display: "swap",
  variable: "--font-byeolbit",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${grandiflora.variable} ${byeolbit.variable}`}>
      <body className="min-h-dvh antialiased">
        {/* 링크를 누르면 바로 진행 막대 (spec.md 4.2 "누름 반응"). useSearchParams 를 쓰므로 Suspense 로 감싼다 */}
        <Suspense fallback={null}><NavProgress /></Suspense>
        {children}
        {analyticsOn && <WebAnalytics />}
      </body>
    </html>
  );
}
