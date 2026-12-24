import React, { useEffect, useRef, useState } from "react";

import { createRoot } from "react-dom/client";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  auth,
  configured,
  ADMIN_EMAIL,
  login,
  logout,
  loadData,
  saveQuote,
  saveTag,
  importRows,
} from "./firebase";
import {
  BIG3,
  emptyQuote,
  parseCsv,
  type Quote,
  type Tag,
  type ImportRow,
} from "./domain";
import "./style.css";
import "./phase2.css";
import { useAdminText, localizeError } from "./adminText";
import { Visitor } from "./Visitor";
import { useNavigation, menuOf, routeHash } from "./navigation";
import { MenuBar, menus } from "./MenuBar";
import { ModalHead } from "./ModalHead";
import { Breathing } from "./Breathing";
import { InstallButton, useNarrow } from "./InstallButton";
import { Senses } from "./Senses";
import { Thoughts } from "./Thoughts";
import { About } from "./About";
import { categorize } from "./categories";

// Step1~3 화면. 여기서는 홈 화면에 추가 버튼이 푸터 대신 안내 상자 안에 있다.
const stepMenus: (string | null)[] = ["home", "senses", "cbt"];
import { useLanguage, LanguageContext } from "./language";

export function App() {
  const [language, setLanguage] = useLanguage();
  const narrow = useNarrow();
  const t = (ko: string, en: string) => (language === "en" ? en : ko);
  const { route, navigate, motion, clearMotion } = useNavigation();
  const [user, setUser] = useState<User | null>(null),
    [quotes, setQuotes] = useState<Quote[]>([]),
    [tags, setTags] = useState<Tag[]>([]),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  // Step3을 마치고 바로 응원 문구를 보러 가는 중인지.
  const [cheer, setCheer] = useState(false);
  const admin = !!user && user.email === ADMIN_EMAIL && user.emailVerified;
  const menu = menuOf(route),
    // 호흡·감각·CBT는 문장 데이터를 기다리지 않고 바로 연다.
    needsData = menu === null || menu === "sentences";
  const current = menus.find((m) => m.page === menu);
  const title = current ? t(current.ko, current.en) : t("관리자", "Admin");
  useEffect(() => {
    // 문장 상세는 Visitor가 문장으로 제목을 정한다.
    if (route.page !== "detail") document.title = title;
  }, [title, route.page]);
  // 다른 화면으로 옮기면 모바일 메뉴를 닫는다.
  useEffect(() => setMenuOpen(false), [route]);
  // 더보기 드롭다운은 바깥을 누르거나 Esc를 누르면 닫는다. Esc는 초점을 버튼으로 돌린다.
  const openMenu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      openMenu.current?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  // 마지막에 요청한 데이터만 쓴다. 로그인 직후 늦게 온 방문자용 데이터가 관리자용을 덮으면 저장이 실패한다.
  const latest = useRef(0);
  async function refresh() {
    const ticket = ++latest.current;
    setLoading(true);
    setError("");
    try {
      const data = await loadData(admin);
      if (ticket !== latest.current) return;
      setQuotes(data.quotes);
      setTags(data.tags);
    } catch {
      if (ticket !== latest.current) return;
      setError(
        t(
          "데이터를 불러오지 못했어요. 연결과 Firebase 권한 설정을 확인해 주세요.",
          "Unable to load quotes. Check your connection and try again.",
        ),
      );
    } finally {
      if (ticket === latest.current) setLoading(false);
    }
  }
  useEffect(() => {
    if (auth)
      return onAuthStateChanged(auth, (u) => {
        setUser(u);
        setQuotes([]);
        setTags([]);
      });
  }, []);
  useEffect(() => {
    void refresh();
  }, [admin]);
  async function action(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
    } catch (e) {
      setError(
        e instanceof Error
          ? localizeError(e.message, language)
          : t(
              "작업에 실패했어요. 다시 시도해 주세요.",
              "Something went wrong. Please try again.",
            ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <LanguageContext.Provider value={language}>
      <header className={menuOpen ? "open" : undefined}>
        {/* PC에서는 헤더에 그대로 놓이고, 모바일에서는 더보기 드롭다운이 된다. */}
        <div
          className="more-menu"
          id="more-menu"
          onClick={(e) => {
            // 지금 화면의 링크를 눌러도 닫는다.
            if ((e.target as Element).closest("a")) setMenuOpen(false);
          }}
        >
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            navigate({ page: "home" });
          }}
        >
          칠은영쌤이필요해
        </a>
        <a
          className="more-link"
          href={routeHash({ page: "sentences" })}
          aria-current={menu === "sentences" ? "page" : undefined}
          onClick={(e) => {
            e.preventDefault();
            navigate({ page: "sentences" });
          }}
        >
          {t("응원 문구", "Encouragement")}
        </a>
        <a
          className="more-link"
          href={routeHash({ page: "about" })}
          aria-current={menu === "about" ? "page" : undefined}
          onClick={(e) => {
            e.preventDefault();
            navigate({ page: "about" });
          }}
        >
          {t("서비스 소개", "About")}
        </a>
        <div className="header-end">
        <nav aria-label={t("주요 메뉴", "Main navigation")}>
          <button
            className="nav nav-admin"
            aria-current={route.page === "admin" ? "page" : undefined}
            onClick={() => navigate({ page: "admin" })}
          >
            {t("관리자", "Admin")}
          </button>
          {admin && (
            <button
              className="nav nav-admin"
              onClick={() => void action(logout)}
            >
              {t("로그아웃", "Sign out")}
            </button>
          )}
          <div
            className="language-switch"
            role="group"
            aria-label={t("언어 선택", "Language")}
          >
            <button
              className="language-button"
              aria-pressed={language === "ko"}
              onClick={() => setLanguage("ko")}
            >
              KO
            </button>
            <button
              className="language-button"
              aria-pressed={language === "en"}
              onClick={() => setLanguage("en")}
            >
              EN
            </button>
          </div>
        </nav>
        </div>
        </div>
        <MenuBar current={menu} onSelect={(page) => navigate({ page })} />
        {/* 모바일에서만 보인다. Step 밖의 메뉴를 여닫는다. */}
        <button
          type="button"
          className={
            "menu-toggle" +
            (menu === "sentences" || menu === "about" ? " current" : "")
          }
          aria-expanded={menuOpen}
          aria-controls="more-menu"
          aria-label={t("더보기", "More")}
          ref={openMenu}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {/* Carbon OverflowMenuVertical */}
          <svg width="20" height="20" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
            <circle cx="16" cy="8" r="2" />
            <circle cx="16" cy="16" r="2" />
            <circle cx="16" cy="24" r="2" />
          </svg>
        </button>
        {/* 바깥을 처음 누르면 메뉴만 닫히고 그 자리의 버튼은 눌리지 않는다. */}
        <div className="more-backdrop" onClick={() => setMenuOpen(false)} />
      </header>
      {!configured && needsData && (
        <div className="preview-note">
          {t(
            "미리보기 · Firebase 연결 후 관리자 기능을 사용할 수 있어요.",
            "Preview · Connect Firebase to use administrator features.",
          )}
        </div>
      )}
      {error && needsData && (
        <div className="message error" role="alert">
          {error}
          <button className="text-button" onClick={() => void refresh()}>
            {t("다시 불러오기", "Retry")}
          </button>
        </div>
      )}
      {notice && (
        <div className="message" role="status">
          {notice}
        </div>
      )}
      <div className="page-viewport">
        <div
          className="page-stage"
          data-motion={motion || undefined}
          onAnimationEnd={clearMotion}
        >
          {menu === "home" && (
            <Breathing
              language={language}
              onNext={() => navigate({ page: "senses" })}
            />
          )}
          {menu === "senses" && (
            <Senses
              language={language}
              onNext={() => navigate({ page: "cbt" })}
            />
          )}
          {menu === "cbt" && (
            <Thoughts
              language={language}
              onNext={() => {
                setCheer(true);
                navigate({ page: "sentences" });
              }}
            />
          )}
          {stepMenus.includes(menu) && (
            <section className="return-note">
              <div>
                <p>
                  {narrow
                    ? t(
                        "힘들 때 다시 오세요. 홈 화면에 추가하면 바로 열 수 있어요.",
                        "Come back when it gets hard. Add this to your home screen to open it right away.",
                      )
                    : t(
                        "힘들 때 다시 오세요. 즐겨찾기에 추가하면 바로 열 수 있어요.",
                        "Come back when it gets hard. Bookmark this page to open it right away.",
                      )}
                </p>
                <InstallButton />
              </div>
            </section>
          )}
          {menu === "about" && (
            <About onStart={() => navigate({ page: "home" })} />
          )}
          {loading ? (
            needsData && (
              <main className="empty" role="status">
                {t("문장을 불러오고 있어요.", "Loading your quotes…")}
              </main>
            )
          ) : (
            <>
              <div hidden={menu !== "sentences"}>
                <Visitor
                  // 관리자 화면에는 원래 키워드를, 방문자 화면에는 묶음을 보여 준다.
                  {...(admin ? categorize({ quotes, tags }) : { quotes, tags })}
                  language={language}
                  route={route}
                  navigate={navigate}
                  cheer={cheer}
                  onCheered={() => setCheer(false)}
                />
              </div>
              {route.page === "admin" && (
                <main className="admin-shell">
                  {!admin ? (
                    <section className="login">
                      <p className="eyebrow">ADMIN</p>
                      <h1>
                        {t("문장을 돌보는 공간", "A space to care for words")}
                      </h1>
                      <p>
                        {t(
                          "관리자 계정으로 로그인해 주세요.",
                          "Sign in with the administrator account.",
                        )}
                      </p>
                      <p className="muted">{ADMIN_EMAIL}</p>
                      <button
                        disabled={!configured || busy}
                        className="primary"
                        onClick={() => void action(login)}
                      >
                        {t("Google 계정으로 로그인", "Sign in with Google")}{" "}
                        <span>↗</span>
                      </button>
                      {!configured && (
                        <p className="muted">
                          {t(
                            "Firebase 연결 설정을 기다리고 있어요.",
                            "Firebase connection settings are required.",
                          )}
                        </p>
                      )}
                    </section>
                  ) : (
                    <Admin
                      quotes={quotes}
                      tags={tags}
                      busy={busy}
                      action={action}
                      refresh={refresh}
                      notify={setNotice}
                    />
                  )}
                </main>
              )}
            </>
          )}
        </div>
      </div>
      <footer>
        <span>칠은영쌤이필요해</span>
        <span>© {new Date().getFullYear()} All rights reserved.</span>
        {/* 힘든 상태가 이어질 때 바로 걸 수 있게 모든 화면에 둔다. */}
        <a href="tel:1577-0199">
          {t(
            "힘들면 전화하세요 1577-0199 (24시간)",
            "Need help? Call 1577-0199 (24h, Korea)",
          )}
        </a>
        {!stepMenus.includes(menu) && <InstallButton />}
      </footer>
    </LanguageContext.Provider>
  );
}

type AdminProps = {
  quotes: Quote[];
  tags: Tag[];
  busy: boolean;
  action: (f: () => Promise<void>) => Promise<void>;
  refresh: () => Promise<void>;
  notify: (s: string) => void;
};
export function Admin({
  quotes,
  tags,
  busy,
  action,
  refresh,
  notify,
}: AdminProps) {
  const tr = useAdminText();
  const [tab, setTab] = useState("quotes"),
    [edit, setEdit] = useState<Quote | null>(null),
    [tagEdit, setTagEdit] = useState<Tag | null>(null),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("all"),
    [tagFilter, setTagFilter] = useState(""),
    [rows, setRows] = useState<ImportRow[]>([]),
    [excluded, setExcluded] = useState<number[]>([]),
    [languages, setLanguages] = useState<Record<number, string>>({}),
    [file, setFile] = useState("");
  const modalOpen = Boolean(edit || tagEdit);
  useEffect(() => {
    if (!modalOpen) return;
    const previous = document.activeElement as HTMLElement;
    const bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
      if (!dialog) return;
      if (e.key === "Escape" && !busy) {
        setEdit(null);
        setTagEdit(null);
      }
      if (e.key === "Tab") {
        const items = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            "button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href]",
          ),
        );
        const first = items[0],
          last = items.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = bodyOverflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [modalOpen, busy]);
  const list = quotes.filter(
    (q) =>
      (filter === "all" || q.status === filter) &&
      (!tagFilter || q.emotionTagIds.includes(tagFilter)) &&
      (q.originalText.toLowerCase().includes(search.toLowerCase()) ||
        q.emotionTagIds.some((id) =>
          tags.find((t) => t.id === id)?.nameKo.includes(search),
        )),
  );
  async function commitQuote() {
    if (!edit) return;
    if (
      quotes.some(
        (q) =>
          q.id !== edit.id &&
          q.originalText.trim().replace(/\s+/g, " ") ===
            edit.originalText.trim().replace(/\s+/g, " "),
      )
    )
      throw new Error(tr("동일한 문장이 이미 있어요."));
    await saveQuote(edit);
    setEdit(null);
    await refresh();
    notify(tr("문장을 저장했어요."));
  }
  async function readFile(f: File) {
    if (f.size > 5 * 1024 * 1024)
      throw new Error(tr("5MB 이하의 CSV 파일을 선택해 주세요."));
    setRows([]);
    setFile("");
    const data = parseCsv(await f.text(), quotes, tags);
    setRows(data);
    setExcluded([]);
    setLanguages({});
    setFile(f.name);
  }
  return (
    <>
      <div className="admin-heading">
        <div>
          <p className="eyebrow">ADMIN</p>
          <h1>{tr("문장 관리")}</h1>
        </div>
        <p className="muted">
          {tr("문장")}
          {quotes.length}
          {tr("개 · 공개")}{" "}
          {quotes.filter((q) => q.status === "published").length}
          {tr("개")}
        </p>
      </div>
      <div className="tabs" role="tablist" aria-label={tr("관리 메뉴")}>
        {[
          ["quotes", tr("문장")],
          ["tags", tr("감정 태그")],
          ["import", tr("CSV 가져오기")],
        ].map(([id, name]) => (
          <button
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? "active" : ""}
            key={id}
            onClick={() => {
              setTab(id);
              setEdit(null);
              setTagEdit(null);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {tab === "quotes" && (
        <>
          <div className="tools">
            <label className="search-label">
              {tr("문장 검색")}
              <input
                aria-label={tr("문장 검색")}
                placeholder={tr("문장 또는 감정 검색")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <label>
              {tr("공개 상태")}
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">{tr("전체 상태")}</option>
                <option value="published">{tr("공개")}</option>
                <option value="draft">{tr("비공개")}</option>
              </select>
            </label>
            <label>
              {tr("감정")}
              <select
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
              >
                <option value="">{tr("전체 감정")}</option>
                {tags.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nameKo}
                  </option>
                ))}
              </select>
            </label>
            <button className="primary" onClick={() => setEdit(emptyQuote())}>
              {tr("문장 등록 +")}
            </button>
          </div>
          <div className="records">
            {list.map((q) => (
              <div className="record" key={q.id}>
                <div>
                  <span className={"badge " + q.status}>
                    {q.status === "published" ? tr("공개") : tr("비공개")}
                  </span>
                  <p className="record-text">{q.originalText}</p>
                  <div className="small-tags">
                    {q.emotionTagIds.map((id) => (
                      <span key={id}>
                        {tags.find((t) => t.id === id)?.nameKo ||
                          tr("삭제된 감정")}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="row-actions">
                  <button
                    className="secondary"
                    onClick={() => setEdit({ ...q })}
                  >
                    {tr("수정")}
                  </button>
                  <button
                    disabled={busy}
                    className="text-button danger"
                    onClick={() => {
                      if (
                        confirm(
                          tr("이 문장을 삭제할까요? 삭제 후 복구할 수 없어요."),
                        )
                      )
                        void action(async () => {
                          await saveQuote(q, true);
                          await refresh();
                        });
                    }}
                  >
                    {tr("삭제")}
                  </button>
                </div>
              </div>
            ))}
            {!list.length && (
              <p className="empty">{tr("표시할 문장이 없어요.")}</p>
            )}
          </div>
        </>
      )}
      {tab === "tags" && (
        <>
          <div className="tools">
            <p className="muted">
              {tr(
                "Big 3는 나중에 지정할 수 있어요. 연결된 문장이 있으면 감정을 먼저 재지정해 주세요.",
              )}
            </p>
            <button
              className="primary"
              onClick={() =>
                setTagEdit({
                  id: crypto.randomUUID(),
                  nameKo: "",
                  nameEn: "",
                  big3Ids: [],
                  isActive: true,
                  quoteCount: 0,
                })
              }
            >
              {tr("감정 추가 +")}
            </button>
          </div>
          <div className="records">
            {tags
              .sort((a, b) => a.nameKo.localeCompare(b.nameKo, "ko"))
              .map((t) => (
                <div className="record" key={t.id}>
                  <div>
                    <h3>
                      {t.nameKo} <span className="muted">{t.nameEn}</span>
                    </h3>
                    <p className="muted">
                      {t.big3Ids.join(" · ") || tr("Big 3 미지정")}
                      {tr("· 문장")} {t.quoteCount}
                      {tr("개 ·")}
                      {t.isActive ? tr("활성") : tr("비활성")}
                    </p>
                  </div>
                  <div className="row-actions">
                    <button
                      className="secondary"
                      onClick={() => setTagEdit({ ...t })}
                    >
                      {tr("수정")}
                    </button>
                    <button
                      className="text-button danger"
                      disabled={busy || t.quoteCount > 0}
                      title={
                        t.quoteCount
                          ? tr("연결된 문장의 감정을 먼저 재지정해 주세요.")
                          : undefined
                      }
                      onClick={() => {
                        if (confirm(tr("‘{0}’ 감정을 삭제할까요?", [t.nameKo])))
                          void action(async () => {
                            await saveTag(t, true);
                            await refresh();
                          });
                      }}
                    >
                      {tr("삭제")}
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </>
      )}
      {tab === "import" && (
        <section className="import-panel">
          <h2>{tr("CSV에서 문장 가져오기")}</h2>
          <p className="muted">
            {tr(
              "문장과 감정 키워드를 그대로 가져와요. 감정이 있으면 바로 공개하고, 감정이 없으면 비공개 초안으로 저장해요.",
            )}
          </p>
          <p className="muted">
            {tr(
              "본문은 ‘문장’ 열, 출처는 ‘출처’ 열에 따로 적어 주세요. (선택: ‘출처 URL’ 열)",
            )}
          </p>
          <label className="file-box">
            {tr("CSV 파일 선택")}
            <input
              disabled={busy}
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void action(() => readFile(f));
                e.target.value = "";
              }}
            />
          </label>
          <p className="muted">
            {tr("UTF-8 CSV · 최대 5MB · XLSX 지원은 다음 단계에서 추가해요.")}
          </p>
          {rows.length > 0 && (
            <>
              <div className="import-summary">
                <h3>{file}</h3>
                <p>
                  {tr("총")}
                  {rows.length}
                  {tr("개 · 오류")} {rows.filter((r) => r.issues.length).length}
                  {tr("개 · 경고")}{" "}
                  {
                    rows.filter((r) => !r.issues.length && r.warning.length)
                      .length
                  }
                  {tr("개")}
                </p>
                <p className="muted">
                  {tr("매핑: 문장 → 원문 / 해소 대상 감정 → 감정 태그")}
                  <br />
                  {tr(
                    "새 감정의 Big 3와 영어 이름은 미지정으로 두어요. 원문 언어는 아래에서 확인해 주세요.",
                  )}
                </p>
              </div>
              <div className="import-rows">
                {rows.map((r) => (
                  <div
                    className={
                      "import-row " + (r.issues.length ? "invalid" : "")
                    }
                    key={r.line}
                  >
                    <label className="check">
                      <input
                        type="checkbox"
                        disabled={!!r.issues.length || busy}
                        checked={!excluded.includes(r.line) && !r.issues.length}
                        onChange={() =>
                          setExcluded((a) =>
                            a.includes(r.line)
                              ? a.filter((n) => n !== r.line)
                              : [...a, r.line],
                          )
                        }
                      />
                      {r.line}
                      {tr("행")}
                    </label>
                    <div>
                      <p className="record-text">{r.text}</p>
                      {(r.source || r.sourceUrl) && (
                        <p className="muted">
                          {tr("출처")}:{" "}
                          {[r.source, r.sourceUrl].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      <p className="muted">
                        {r.names.join(" · ") || tr("감정 없음")}
                      </p>
                      {r.big3.length > 0 && (
                        <p className="muted">
                          {tr("원본 Big 3:")}
                          {r.big3.join(", ")}
                        </p>
                      )}
                      <p className={r.issues.length ? "danger" : "muted"}>
                        {[...r.issues, ...r.warning]
                          .map((issue) => tr(issue))
                          .join(" / ") || tr("정상")}
                      </p>
                    </div>
                    <label>
                      {tr("원문 언어")}
                      <select
                        disabled={busy}
                        value={languages[r.line] || ""}
                        onChange={(e) =>
                          setLanguages((l) => ({
                            ...l,
                            [r.line]: e.target.value,
                          }))
                        }
                      >
                        <option value="">{tr("미확인")}</option>
                        <option value="ko">{tr("한국어")}</option>
                        <option value="en">{tr("영어")}</option>
                        <option value="other">{tr("기타")}</option>
                      </select>
                    </label>
                  </div>
                ))}
              </div>
              <div className="import-confirm">
                <p>
                  {tr("선택한")}{" "}
                  {
                    rows.filter(
                      (r) => !r.issues.length && !excluded.includes(r.line),
                    ).length
                  }
                  {tr(
                    "개 문장을 등록해요. 언어 미확인 문장은 원문 그대로 표시해요.",
                  )}
                </p>
                <button
                  className="primary"
                  disabled={
                    busy ||
                    !rows.some(
                      (r) => !r.issues.length && !excluded.includes(r.line),
                    )
                  }
                  onClick={() =>
                    void action(async () => {
                      const count = await importRows(
                        rows.filter((r) => !excluded.includes(r.line)),
                        quotes,
                        tags,
                        languages,
                      );
                      setRows([]);
                      await refresh();
                      notify(tr("{0}개의 문장을 등록했어요.", [count]));
                    })
                  }
                >
                  {busy ? tr("등록 중…") : tr("확인 후 등록")}
                </button>
              </div>
            </>
          )}
        </section>
      )}
      {edit && (
        <div className="modal-backdrop">
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quote-edit-title"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void action(commitQuote);
              }}
            >
              <ModalHead
                id="quote-edit-title"
                title={
                  tr("문장") +
                  (quotes.some((q) => q.id === edit.id) ? tr("수정") : tr("등록"))
                }
                disabled={busy}
                onClose={() => setEdit(null)}
              />
              <label>
                {tr("원문")}
                <textarea
                  required
                  autoFocus
                  rows={5}
                  maxLength={20000}
                  value={edit.originalText}
                  onChange={(e) =>
                    setEdit({ ...edit, originalText: e.target.value })
                  }
                />
              </label>
              {/* 본문과 출처는 따로 저장한다. 출처 칸을 원문 바로 아래에 둔다. */}
              <label>
                {tr("출처명")}
                <input
                  type="text"
                  placeholder={tr("사람·책·방송 이름은 원문 대신 여기에")}
                  value={edit.sourceTitle}
                  onChange={(e) =>
                    setEdit({ ...edit, sourceTitle: e.target.value })
                  }
                />
              </label>
              <label>
                {tr("원문 언어")}
                <select
                  value={edit.originalLanguage}
                  onChange={(e) =>
                    setEdit({ ...edit, originalLanguage: e.target.value })
                  }
                >
                  <option value="">{tr("미확인")}</option>
                  <option value="ko">{tr("한국어")}</option>
                  <option value="en">{tr("영어")}</option>
                  <option value="other">{tr("기타")}</option>
                </select>
              </label>
              {(
                [
                  "translationKo",
                  "translationEn",
                  "author",
                  "sourceUrl",
                ] as const
              ).map((key, i) => (
                <label key={key}>
                  {
                    [
                      tr("한국어 번역"),
                      tr("영어 번역"),
                      tr("저자 / 발언자"),
                      tr("출처 URL"),
                    ][i]
                  }
                  <input
                    type={key === "sourceUrl" ? "url" : "text"}
                    value={edit[key]}
                    onChange={(e) =>
                      setEdit({ ...edit, [key]: e.target.value })
                    }
                  />
                </label>
              ))}
              <fieldset>
                <legend>{tr("감정 태그")}</legend>
                <div className="tag-grid">
                  {tags.map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      className={
                        "chip " +
                        (edit.emotionTagIds.includes(t.id) ? "selected" : "")
                      }
                      aria-pressed={edit.emotionTagIds.includes(t.id)}
                      onClick={() =>
                        setEdit({
                          ...edit,
                          emotionTagIds: edit.emotionTagIds.includes(t.id)
                            ? edit.emotionTagIds.filter((id) => id !== t.id)
                            : [...edit.emotionTagIds, t.id],
                        })
                      }
                    >
                      {t.nameKo}
                      {!t.isActive ? tr(" (비활성)") : ""}
                    </button>
                  ))}
                </div>
              </fieldset>
              <p className="muted">
                {tr("원본 Big 3:")}
                {edit.importedBig3Ids.join(" · ") || tr("없음")}
              </p>
              <label>
                {tr("공개 허용")}
                <select
                  value={edit.copyrightStatus}
                  onChange={(e) =>
                    setEdit({
                      ...edit,
                      copyrightStatus: e.target
                        .value as Quote["copyrightStatus"],
                    })
                  }
                >
                  <option value="unreviewed">{tr("미확인")}</option>
                  <option value="approved">{tr("공개 허용")}</option>
                  <option value="restricted">{tr("공개 제한")}</option>
                </select>
              </label>
              <label>
                {tr("공개 상태")}
                <select
                  value={edit.status}
                  onChange={(e) =>
                    setEdit({
                      ...edit,
                      status: e.target.value as Quote["status"],
                    })
                  }
                >
                  <option value="draft">{tr("비공개")}</option>
                  <option value="published">{tr("공개")}</option>
                </select>
              </label>
              <div className="modal-actions">
                <button
                  type="button"
                  disabled={busy}
                  className="secondary"
                  onClick={() => setEdit(null)}
                >
                  {tr("취소")}
                </button>
                <button disabled={busy} className="primary" type="submit">
                  {busy ? tr("저장 중…") : tr("저장")}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {tagEdit && (
        <div className="modal-backdrop">
          <section
            className="modal compact"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tag-edit-title"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void action(async () => {
                  if (!tagEdit.nameKo.trim())
                    throw new Error(tr("감정 이름을 입력해 주세요."));
                  if (
                    tags.some(
                      (t) =>
                        t.id !== tagEdit.id &&
                        (t.nameKo.trim() === tagEdit.nameKo.trim() ||
                          (tagEdit.nameEn.trim() &&
                            t.nameEn.toLowerCase() ===
                              tagEdit.nameEn.trim().toLowerCase())),
                    )
                  )
                    throw new Error(tr("이미 등록된 감정 이름이에요."));
                  await saveTag(tagEdit);
                  setTagEdit(null);
                  await refresh();
                  notify(tr("감정을 저장했어요."));
                });
              }}
            >
              <ModalHead
                id="tag-edit-title"
                title={tr("감정 태그 편집")}
                disabled={busy}
                onClose={() => setTagEdit(null)}
              />
              <label>
                {tr("한국어 이름")}
                <input
                  required
                  autoFocus
                  value={tagEdit.nameKo}
                  onChange={(e) =>
                    setTagEdit({ ...tagEdit, nameKo: e.target.value })
                  }
                />
              </label>
              <label>
                {tr("영어 이름")}
                <input
                  value={tagEdit.nameEn}
                  onChange={(e) =>
                    setTagEdit({ ...tagEdit, nameEn: e.target.value })
                  }
                />
              </label>
              <fieldset>
                <legend>{tr("Big 3 연결")}</legend>
                {BIG3.map((b) => (
                  <label className="check" key={b}>
                    <input
                      type="checkbox"
                      checked={tagEdit.big3Ids.includes(b)}
                      onChange={() =>
                        setTagEdit({
                          ...tagEdit,
                          big3Ids: tagEdit.big3Ids.includes(b)
                            ? tagEdit.big3Ids.filter((v) => v !== b)
                            : [...tagEdit.big3Ids, b],
                        })
                      }
                    />
                    {b}
                  </label>
                ))}
              </fieldset>
              <label className="check">
                <input
                  type="checkbox"
                  checked={tagEdit.isActive}
                  onChange={(e) =>
                    setTagEdit({ ...tagEdit, isActive: e.target.checked })
                  }
                />
                {tr("활성 · 사용자에게 표시")}
              </label>
              <p className="muted">
                {tr("연결된 문장")}
                {tagEdit.quoteCount}
                {tr("개")}
              </p>
              <div className="modal-actions">
                <button
                  type="button"
                  disabled={busy}
                  className="secondary"
                  onClick={() => setTagEdit(null)}
                >
                  {tr("취소")}
                </button>
                <button className="primary" disabled={busy}>
                  {tr("저장")}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
const root = document.getElementById("root");
if (root)
  createRoot(root).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
