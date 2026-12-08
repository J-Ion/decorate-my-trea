import Link from "next/link";
import SiteLogo from "@/components/SiteLogo";
import { redirect } from "next/navigation";
import AdminCreateForm from "@/components/AdminCreateForm";
import AdminProfessorList from "@/components/AdminProfessorList";
import AdminProfessorRequests from "@/components/AdminProfessorRequests";
import ConfirmSubmitButton from "@/components/ConfirmSubmitButton";
import Toast from "@/components/Toast";
import { adminResolve } from "@/app/actions";
import { SITE_URL } from "@/lib/constants";
import {
  getAdminProfessorRequests, getAdminSpecialTrees, getProfessorRequestsOpen, getProfile, getReportedLetters, getUser, loginPath,
} from "@/lib/data";

export const dynamic = "force-dynamic";

const TABS = [
  { id: "make", label: "트리 만들기" },
  { id: "list", label: "교수님 목록" },
  { id: "requests", label: "요청" },
  { id: "reports", label: "신고" },
] as const;
type TabId = (typeof TABS)[number]["id"];

// 액션이 /admin?toast=… 로 보내면 화면 아래 알림 (spec.md 5.1)
const TOASTS: Record<string, string> = {
  created: "교수님 트리를 만들었어요. 바로 열렸어요",
  created_closed: "트리는 만들었지만 열지 못했어요. 목록에서 다시 열기를 눌러 주세요",
  updated: "교수님 트리 정보를 고쳤어요",
  opened: "트리를 다시 열었어요",
  closed: "트리를 닫았어요",
  link_issued: "열람 링크를 만들었어요. 복사해서 교수님께 보내 주세요",
  created_no_email: "트리는 만들었지만 교수님 메일을 저장하지 못했어요. 목록에서 다시 넣어 주세요",
  email_saved: "교수님 메일을 저장했어요. 이 메일로 인증해야 편지를 읽을 수 있어요",
  email_cleared: "교수님 메일을 지웠어요. 메일을 넣기 전에는 링크로 편지를 읽을 수 없어요",
  email_invalid: "메일 주소를 다시 확인해 주세요",
  restored: "편지를 되살렸어요",
  deleted: "편지를 지웠어요",
  failed: "저장하지 못했어요. 잠시 후 다시 시도해 주세요.",
  request_marked: "요청 표시를 바꿨어요",
  request_deleted: "요청을 지웠어요",
  demo: "데모라 저장되지 않아요",
};

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string; toast?: string }> }) {
  const user = await getUser();
  if (!user) redirect(loginPath("/admin"));
  const profile = await getProfile();

  if (!profile?.is_admin) {
    return (
      <main className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <p className="text-5xl" aria-hidden>🔒</p>
          <h1 className="font-display mt-4 text-2xl">관리자만 볼 수 있어요</h1>
          <Link href="/me" className="btn btn-primary mt-6">내 트리로</Link>
        </div>
      </main>
    );
  }

  const { tab: rawTab, toast } = await searchParams;
  const tab: TabId = TABS.some((t) => t.id === rawTab) ? (rawTab as TabId) : "make";

  // 신고 건수·표시 안 한 요청 수(S23)는 탭 이름에 보여 늘 조회한다
  const [reports, trees, requests, requestsOpen] = await Promise.all([
    getReportedLetters(),
    tab === "list" ? getAdminSpecialTrees() : Promise.resolve([]),
    getAdminProfessorRequests(),
    tab === "requests" ? getProfessorRequestsOpen() : Promise.resolve(false),
  ]);
  const newRequests = requests.filter((r) => !r.status).length;
  // 최근 만든 순 (D7, spec.md 4.6): admin_list_special_trees 는 만든 순서대로 주므로 뒤집는다.
  // 허락 대기 흐름이 없어져 관심 수·상태 거르기는 보이지 않는다
  const professors = trees.filter((t) => t.kind === "professor").reverse()
    // 열람 링크 주소는 서버에서 만든다 (SITE_URL 이 서버 전용 환경변수 VERCEL_URL 을 쓸 수 있음)
    .map((t) => ({ ...t, readUrl: t.read_key ? `${SITE_URL}/t/${t.slug}?key=${t.read_key}` : null }));

  return (
    <main className="mx-auto min-h-dvh max-w-md">
      <header className="flex h-14 items-center justify-between px-4">
        <SiteLogo />
        <Link href="/me" className="flex min-h-11 items-center px-2 text-sm opacity-85">← 내 트리</Link>
      </header>
      <h1 className="font-display px-4 pb-2 text-2xl">관리자</h1>

      <nav aria-label="관리자 메뉴" className="grid grid-cols-[1.2fr_1.2fr_0.8fr_0.8fr] border-b border-white/20 px-2">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/admin?tab=${t.id}`}
            aria-current={t.id === tab ? "page" : undefined}
            className={`flex min-h-13 items-center justify-center border-b-[3px] text-sm ${t.id === tab ? "border-white font-bold" : "border-transparent opacity-70"}`}
          >
            {t.id === "reports" ? `${t.label} ${reports.length}` : t.id === "requests" ? `${t.label} ${newRequests}` : t.label}
          </Link>
        ))}
      </nav>

      <div className="px-4 py-5">
        {tab === "make" && (
          <section aria-label="교수님 트리 만들기">
            <p className="mb-3 text-sm leading-6 opacity-85">허락을 받은 교수님만 트리를 만들어요. 만든 트리는 바로 열려 학생들이 편지를 쓸 수 있어요.</p>
            <div className="card p-4"><AdminCreateForm /></div>
          </section>
        )}

        {tab === "list" && (
          <section aria-label="교수님 목록" className="flex flex-col gap-2.5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-xl">교수님 목록</h2>
              <span className="text-xs opacity-75">최근 만든 순</span>
            </div>
            <p className="text-sm leading-6 opacity-85">허락을 받은 교수님만 트리를 만들어요. 만든 트리는 바로 열려 학생들이 편지를 쓸 수 있어요.</p>
            <AdminProfessorList professors={professors} />
          </section>
        )}

        {tab === "requests" && (
          <section aria-label="교수님 트리 요청" className="flex flex-col gap-2.5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-xl">교수님 트리 요청</h2>
              <span className="text-xs opacity-75">많이 요청된 순</span>
            </div>
            <AdminProfessorRequests requests={requests} open={requestsOpen} />
          </section>
        )}

        {tab === "reports" && (
          <section aria-label="신고" className="flex flex-col gap-2.5">
            <h2 className="font-display text-xl">신고된 편지 <span className="text-base opacity-70">{reports.length}건</span></h2>
            {reports.length === 0 && <p className="rounded-xl border border-dashed border-white/40 p-4 text-center text-sm opacity-80">신고된 편지가 없어요</p>}
            {reports.map((l) => (
              <div key={l.id} className="card flex flex-col gap-2.5 p-4">
                <div className="flex justify-between gap-2 text-xs text-slate-500">
                  <span className="truncate">{l.tree_title ?? "(알 수 없는 트리)"}</span>
                  <span className="shrink-0">{new Date(l.created_at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}</span>
                </div>
                <p className="whitespace-pre-wrap rounded-lg bg-slate-100 px-3 py-2.5 text-sm leading-6">{l.content}</p>
                <div className="grid grid-cols-2 gap-2">
                  <form action={adminResolve}>
                    <input type="hidden" name="letter_id" value={l.id} />
                    <input type="hidden" name="restore" value="1" />
                    <button className="btn btn-light w-full !py-2 text-sm">복구</button>
                  </form>
                  <form action={adminResolve}>
                    <input type="hidden" name="letter_id" value={l.id} />
                    <input type="hidden" name="restore" value="0" />
                    <ConfirmSubmitButton confirm="이 편지를 삭제할까요? 되돌릴 수 없어요." pendingLabel="삭제하는 중…" className="btn btn-primary w-full !py-2 text-sm">삭제…</ConfirmSubmitButton>
                  </form>
                </div>
              </div>
            ))}
          </section>
        )}
      </div>
      <Toast message={(toast && TOASTS[toast]) || null} clearQuery />
    </main>
  );
}
