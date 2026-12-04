"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { demoSignIn } from "@/app/actions";
import { createClient } from "@/lib/supabase/client";

// 카카오·Google 둘 다 눈 얹은 버튼 (D7 로그인)
const KAKAO = "btn btn-lg btn-snow w-full !bg-[#FEE500] !text-[#191919] shadow-[0_4px_0_#c9b500]";
const GOOGLE = "btn btn-light btn-lg btn-snow w-full";

export default function LoginButtons({ next = "/me", enableEmail = false, demo = false }: { next?: string; enableEmail?: boolean; demo?: boolean }) {
  // 데모 모드: 실제 OAuth 대신 이 브라우저에 가짜 로그인 상태를 저장한다 (spec.md 4.2)
  if (demo) {
    return (
      <form action={demoSignIn} className="flex w-full flex-col gap-3">
        <input type="hidden" name="next" value={next} />
        <DemoButton className={KAKAO}>💬 카카오로 시작하기</DemoButton>
        <DemoButton className={GOOGLE}>Google로 시작하기</DemoButton>
      </form>
    );
  }
  return <RealLoginButtons next={next} enableEmail={enableEmail} />;
}

function DemoButton({ className, children }: { className: string; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending}>{pending ? "로그인하는 중…" : children}</button>;
}

function RealLoginButtons({ next, enableEmail }: { next: string; enableEmail: boolean }) {
  const [loading, setLoading] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const redirectTo = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function oauth(provider: "kakao" | "google") {
    setLoading(provider);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: redirectTo() } });
      if (!error) return; // 로그인 화면으로 이동하는 중
      console.error("[login] signInWithOAuth", { provider, code: error.code, message: error.message });
    } catch (e) {
      console.error("[login] signInWithOAuth", { provider, message: e instanceof Error ? e.message : String(e) });
    }
    // 실패하면 버튼이 "이동하는 중…"에 멈추지 않게 풀고 안내한다
    setLoading(null);
    setError("로그인 화면을 열지 못했어요. 잠시 후 다시 눌러 주세요.");
  }

  async function magic() {
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo() } });
      if (!error) return setSent(true);
      console.error("[login] signInWithOtp", { code: error.code, message: error.message });
    } catch (e) {
      console.error("[login] signInWithOtp", { message: e instanceof Error ? e.message : String(e) });
    }
    setError("메일을 보내지 못했어요. 주소를 확인하고 다시 시도해 주세요.");
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <button className={KAKAO} onClick={() => oauth("kakao")} disabled={!!loading}>
        💬 {loading === "kakao" ? "카카오로 이동하는 중…" : "카카오로 시작하기"}
      </button>
      <button className={GOOGLE} onClick={() => oauth("google")} disabled={!!loading}>
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
        {loading === "google" ? "Google로 이동하는 중…" : "Google로 시작하기"}
      </button>
      {enableEmail && (
        <div className="mt-2 flex gap-2">
          {sent ? <p className="text-sm">메일함을 확인해주세요 📮</p> : (
            <>
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="이메일 (테스트용)"
                className="min-w-0 flex-1 rounded-full bg-white px-4 py-2 text-black" />
              <button className="btn btn-ghost !py-2" onClick={magic}>링크 받기</button>
            </>
          )}
        </div>
      )}
      {error && <p role="alert" className="text-sm font-bold text-red-200">{error}</p>}
    </div>
  );
}
