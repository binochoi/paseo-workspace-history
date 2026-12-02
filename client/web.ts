import { Platform } from "react-native";

export type Place = { serverId: string; workspaceId: string };

const same = (a?: Place, b?: Place) =>
  a?.serverId === b?.serverId && a?.workspaceId === b?.workspaceId;

// ⌘←, ⌘→ 로 들렀던 작업 공간을 오간다. 웹(데스크톱)에서만 동작한다.
export function startHistory(open: (place: Place) => void): () => void {
  if (Platform.OS !== "web") return () => {};
  const win = globalThis as any;
  let list: Place[] = [];
  let pos = -1;
  // 이동이 끝나기 전에 지나가는 화면은 적지 않는다.
  let waitUntil = 0;

  function read(): Place | undefined {
    const part = /^\/h\/([^/]+)\/workspace\/([^/]+)/.exec(win.location.pathname);
    if (!part) return;
    return { serverId: decodeURIComponent(part[1]!), workspaceId: decodeURIComponent(part[2]!) };
  }

  function save() {
    const now = read();
    if (!now) return;
    if (same(now, list[pos])) {
      waitUntil = 0;
      return;
    }
    if (Date.now() < waitUntil) return;
    // 뒤로 갔다가 새 곳을 열면 앞쪽 기록은 버린다.
    list = [...list.slice(0, pos + 1), now].slice(-100);
    pos = list.length - 1;
  }

  // 글이 있는 입력창과 터미널에서는 원래 커서 이동을 살린다.
  function isTyping(el: any): boolean {
    if (!el?.closest) return false;
    if (el.closest(".xterm")) return true;
    if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") return el.value !== "";
    return el.isContentEditable && el.textContent.trim() !== "";
  }

  function onKey(e: any) {
    if (!e.metaKey || e.shiftKey || e.altKey || e.ctrlKey || e.isComposing) return;
    const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (!step || isTyping(e.target)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    save();
    // 작업 공간이 아닌 화면에서 뒤로 가면 마지막에 있던 곳으로 돌아간다.
    const next = step < 0 && !read() && Date.now() > waitUntil ? pos : pos + step;
    const place = list[next];
    if (!place) return;
    pos = next;
    waitUntil = Date.now() + 1500;
    open(place);
  }

  save();
  const timer = setInterval(save, 150);
  win.addEventListener("keydown", onKey, true);
  return () => {
    clearInterval(timer);
    win.removeEventListener("keydown", onKey, true);
  };
}
