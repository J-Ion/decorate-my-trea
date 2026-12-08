"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { demoSignIn } from "@/app/actions";
import { createClient } from "@/lib/supabase/client";
import type { ReaderStatus } from "@/lib/data";

// 교수님 열람 링크의 학교 메일 인증 카드 (S22, spec.md 4.6).
// 메일로 받은 6자리 코드를 입력하는 방식이라, 메일을 다른 앱·브라우저에서 열어도 이 화면에서 로그인된다
// (메일 링크 방식은 요청한 브라우저에서만 로그인돼 인앱 브라우저에서 막힌다). 편지 본문을 줄지는 DB가 판단한다.
// 화면에 교수님 메일 주소를 보여 주지 않는다 — 링크가 새도 주소가 드러나지 않게.

const input = "min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900";
const button = "btn btn-primary w-full";

export default function ReaderEmailLogin({ status, demo = false, next }: { status: Exclude<ReaderStatus, "ok">; demo?: boolean; next: string }) {
  if (status === "no_email") {
    return (
      <div className="card px-4 py-3.5 text-center text-sm leading-6 text-ink">
        아직 열람 준비 중이에요. 운영진에게 알려 주세요.
      </div>
    );
  }
  if (demo) {
    // 데모: 메일을 보내지 않고 데모 로그인을 "교수님 메일로 인증함"으로 친다 (lib/data.ts getLettersByReadKey)
    return (
      <form action={demoSignIn} className="card flex flex-col gap-2 px-4 py-3.5 text-ink">
        <p className="text-center text-sm leading-6">교수님 학교 메일로 인증하면 <b>12월 25일 0시</b>부터 편지를 읽을 수 있어요.</p>
        <input type="hidden" name="next" value={next} />
        <button className={button}>데모: 메일 인증한 것으로 보기</button>
      </form>
    );
  }
  return <RealReaderEmailLogin wrongAccount={status === "wrong_account"} />;
}

function RealReaderEmailLogin({ wrongAccount }: { wrongAccount: boolean }) {
  const router = useRouter();
  const [current, setCurrent] = useState<string | null>(null); // 지금 로그인한 계정의 메일 (다른 계정일 때 안내용)
  const [signedOut, setSignedOut] = useState(!wrongAccount);
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!wrongAccount) return;
    createClient().auth.getUser().then(({ data }) => setCurrent(data.user?.email ?? null)).catch(() => setCurrent(null));
  }, [wrongAccount]);

  async function signOut() {
    setBusy(true);
    setError(null);
    try {
      await createClient().auth.signOut();
      setSignedOut(true);
    } catch {
      setError("로그아웃하지 못했어요. 잠시 후 다시 눌러 주세요.");
    }
    setBusy(false);
  }

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const to = (sentTo ?? email).trim();
    if (!to) return;
    setBusy(true);
    setError(null);
    try {
      // 코드만 받는다 (emailRedirectTo 없음). 처음 인증하는 교수님은 계정이 새로 생긴다
      const { error } = await createClient().auth.signInWithOtp({ email: to, options: { shouldCreateUser: true } });
      if (error) {
        console.error("[reader] signInWithOtp", { code: error.code, message: error.message });
        setError(error.status === 429 ? "잠시 후 다시 받아 주세요. 메일은 1분에 한 번 보낼 수 있어요." : "메일을 보내지 못했어요. 주소를 확인하고 잠시 후 다시 시도해 주세요.");
      } else {
        setSentTo(to);
        setCode("");
      }
    } catch (err) {
      console.error("[reader] signInWithOtp", { message: err instanceof Error ? err.message : String(err) });
      setError("메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
    setBusy(false);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!sentTo) return;
    setBusy(true);
    setError(null);
    try {
      const { error } = await createClient().auth.verifyOtp({ email: sentTo, token: code.trim(), type: "email" });
      if (!error) {
        // 서버가 새 로그인으로 다시 판단한다 (교수님 메일이 아니면 다시 "다른 계정" 안내가 나온다)
        router.refresh();
        return;
      }
      console.error("[reader] verifyOtp", { code: error.code, message: error.message });
      setError("코드가 맞지 않거나 시간이 지났어요. 코드를 다시 받아 주세요.");
    } catch (err) {
      console.error("[reader] verifyOtp", { message: err instanceof Error ? err.message : String(err) });
      setError("인증하지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
    setBusy(false);
  }

  return (
    <div className="card flex flex-col gap-2.5 px-4 py-3.5 text-ink">
      {!signedOut ? (
        <>
          <p className="text-center text-sm leading-6">
            지금 로그인한 계정{current ? <> (<b className="break-all">{current}</b>)</> : ""}은 이 트리의 교수님 메일이 아니에요.
            로그아웃하고 교수님 학교 메일로 인증해 주세요.
          </p>
          <button type="button" className={button} onClick={signOut} disabled={busy}>{busy ? "로그아웃하는 중…" : "로그아웃하고 다시 인증하기"}</button>
        </>
      ) : !sentTo ? (
        <form onSubmit={send} className="flex flex-col gap-2">
          <p className="text-center text-sm leading-6">
            교수님 학교 메일로 인증하면 <b>12월 25일 0시</b>부터 편지를 읽을 수 있어요. 미리 인증해 두셔도 돼요.
          </p>
          <label htmlFor="reader-email" className="text-sm font-bold">학교 메일</label>
          <input
            id="reader-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            autoComplete="email" inputMode="email" placeholder="예: prof@postech.ac.kr" className={input}
          />
          <button className={button} disabled={busy || !email.trim()}>{busy ? "보내는 중…" : "인증 코드 받기"}</button>
        </form>
      ) : (
        <form onSubmit={verify} className="flex flex-col gap-2">
          <p className="text-center text-sm leading-6">
            <b className="break-all">{sentTo}</b>로 보낸 메일의 인증 코드를 입력해 주세요. 메일이 안 보이면 스팸함도 확인해 주세요.
          </p>
          <label htmlFor="reader-code" className="text-sm font-bold">인증 코드</label>
          <input
            id="reader-code" required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 10))}
            autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6,10}" placeholder="6자리 숫자" className={`${input} tracking-[0.3em]`}
          />
          <button className={button} disabled={busy || code.length < 6}>{busy ? "확인하는 중…" : "인증하기"}</button>
          <div className="flex justify-center gap-4 text-sm">
            <button type="button" className="underline underline-offset-4" onClick={() => send()} disabled={busy}>코드 다시 받기</button>
            <button type="button" className="underline underline-offset-4" onClick={() => { setSentTo(null); setError(null); }} disabled={busy}>메일 주소 바꾸기</button>
          </div>
        </form>
      )}
      {error && <p role="alert" className="text-center text-sm font-bold text-red-700">{error}</p>}
    </div>
  );
}
