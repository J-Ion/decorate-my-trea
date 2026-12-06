"use client";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// 누르자마자 반응 (spec.md 4.2 "누름 반응"): 다른 화면으로 가는 링크를 누르면 서버 응답을 기다리는 동안
// 누른 링크에 data-pending(눌림·깜빡임)을, <html>에 data-nav(맨 위 진행 막대)를 붙인다.
// 페이지가 모두 force-dynamic 이고 /, /t/** 에는 loading.tsx 를 두지 않아(LoadingSkeleton 주석) 미리 받을 것이 없어서,
// 이것이 없으면 누른 뒤 다음 화면이 올 때까지 아무 변화가 없다 — 사람은 이걸 "딜레이"로 느낀다.
// 주소가 바뀌면 지우고, 바뀌지 않으면(같은 주소·취소) 15초 뒤에 지운다.
const GIVE_UP_MS = 15000;

function clear() {
  delete document.documentElement.dataset.nav;
  document.querySelectorAll("[data-pending]").forEach((el) => el.removeAttribute("data-pending"));
}

export default function NavProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  // 새 화면이 그려지면 끝
  useEffect(clear, [pathname, search]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    // window 의 버블 단계: React(document 에 붙음)·Link 의 onClick 이 먼저 돈 뒤라, 취소된 클릭도 알 수 있다
    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
      const to = new URL(a.href, location.href);
      if (to.origin !== location.origin) return;
      // 같은 주소(해시만 다름 포함)는 주소가 바뀌지 않아 끝을 알 수 없다
      if (to.pathname === location.pathname && to.search === location.search) return;
      // Link 가 아닌데 누군가 기본 동작을 막았다면 이동하지 않는다. Link 는 preventDefault 후 직접 이동하므로
      // 둘을 가르는 대신, 막혔든 안 막혔든 이동이 시작된다고 본다 (안 바뀌면 GIVE_UP_MS 뒤 지움)
      clear();
      a.setAttribute("data-pending", "");
      document.documentElement.dataset.nav = "pending";
      clearTimeout(timer);
      timer = setTimeout(clear, GIVE_UP_MS);
    }
    // 뒤로 가기 캐시(bfcache)에서 돌아오면 떠날 때의 표시가 남아 있을 수 있다
    function onShow(e: PageTransitionEvent) { if (e.persisted) clear(); }
    window.addEventListener("click", onClick);
    window.addEventListener("pageshow", onShow);
    return () => {
      window.removeEventListener("click", onClick);
      window.removeEventListener("pageshow", onShow);
      clearTimeout(timer);
    };
  }, []);

  // 진행 막대 (globals.css .nav-progress): 보이는 표시만. 화면 읽기 프로그램은 다음 화면 제목을 읽는다
  return <div aria-hidden className="nav-progress" />;
}
