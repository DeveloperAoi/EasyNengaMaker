import React, { useCallback, useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import type {
  AppView,
  NengajoDesign,
  NengajoTemplate,
  SavedNengajo,
  UiTextSize,
} from "@/src/types/nengajo";
import { NENGAJO_TEMPLATES } from "@/src/data/templates";
import {
  deleteSavedNengajo,
  listSavedNengajo,
  loadDraftDesign,
  loadUiTextSize,
  saveDraftDesign,
  saveUiTextSize,
  upsertSavedNengajo,
} from "@/src/utils/storage";
import { HomeView } from "@/src/components/HomeView";
import { TemplateGalleryView } from "@/src/components/TemplateGalleryView";
import { EditorView } from "@/src/components/EditorView";
import { SavedView } from "@/src/components/SavedView";
import { GuideView } from "@/src/components/GuideView";
import { ExportModal } from "@/src/components/ExportModal";

function cloneDesign(design: NengajoDesign): NengajoDesign {
  return JSON.parse(JSON.stringify(design)) as NengajoDesign;
}

export default function App() {
  const [view, setView] = useState<AppView>("home");
  const [uiTextSize, setUiTextSize] = useState<UiTextSize>(() => loadUiTextSize());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active design + Undo/Redo history
  const [design, setDesign] = useState<NengajoDesign>(() =>
    cloneDesign(NENGAJO_TEMPLATES[0].design)
  );
  const [historyPast, setHistoryPast] = useState<NengajoDesign[]>([]);
  const [historyFuture, setHistoryFuture] = useState<NengajoDesign[]>([]);
  const [hasDraft, setHasDraft] = useState(false);
  const [autoSaveText, setAutoSaveText] = useState("自動保存の準備ができています");

  // Saved cards library
  const [savedItems, setSavedItems] = useState<SavedNengajo[]>([]);
  const [activeSavedId, setActiveSavedId] = useState<string | null>(null);

  // Modals & Print
  const [exportTarget, setExportTarget] = useState<NengajoDesign | null>(null);
  const [printImageUrl, setPrintImageUrl] = useState<string | null>(null);
  const [infoModal, setInfoModal] = useState<"about" | "privacy" | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const autoSaveTimerRef = useRef<number | null>(null);

  // Apply UI text size attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute("data-text-size", uiTextSize);
    saveUiTextSize(uiTextSize);
  }, [uiTextSize]);

  // Initial load from IndexedDB
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [draft, saved] = await Promise.all([loadDraftDesign(), listSavedNengajo()]);
      if (!mounted) return;
      setSavedItems(saved);
      if (draft) {
        setDesign(draft);
        setHasDraft(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Debounced auto-save whenever design changes inside editor
  const scheduleAutoSave = useCallback((nextDesign: NengajoDesign) => {
    setAutoSaveText("変更を保存しています...");
    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = window.setTimeout(async () => {
      await saveDraftDesign(nextDesign);
      setHasDraft(true);
      const now = new Date();
      const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now
        .getMinutes()
        .toString()
        .padStart(2, "0")}`;
      setAutoSaveText(`自動保存しました（${timeStr}）`);
    }, 450);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 4000);
  };

  const handleUpdateDesign = useCallback(
    (updater: (prev: NengajoDesign) => NengajoDesign) => {
      setDesign((prev) => {
        const next = updater(prev);
        setHistoryPast((past) => [...past.slice(-24), cloneDesign(prev)]);
        setHistoryFuture([]);
        scheduleAutoSave(next);
        return next;
      });
    },
    [scheduleAutoSave]
  );

  const handleUndo = () => {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    setHistoryPast((past) => past.slice(0, -1));
    setHistoryFuture((future) => [cloneDesign(design), ...future]);
    setDesign(previous);
    scheduleAutoSave(previous);
  };

  const handleRedo = () => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    setHistoryFuture((future) => future.slice(1));
    setHistoryPast((past) => [...past.slice(-24), cloneDesign(design)]);
    setDesign(next);
    scheduleAutoSave(next);
  };

  const navigateTo = (nextView: AppView) => {
    setView(nextView);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectTemplate = (template: NengajoTemplate) => {
    const fresh = cloneDesign(template.design);
    // Preserve sender details and uploaded photo if user already entered them in current session
    if (design.senderName && design.senderName !== "山田 太郎・花子") {
      fresh.senderName = design.senderName;
    }
    if (design.senderAddress && design.senderAddress !== "〒100-0001 東京都千代田区千代田1-1") {
      fresh.senderAddress = design.senderAddress;
    }
    if (design.senderPhone) {
      fresh.senderPhone = design.senderPhone;
    }
    if (design.photo.dataUrl) {
      fresh.photo = { ...fresh.photo, dataUrl: design.photo.dataUrl };
      fresh.hasPhotoArea = true;
    }
    setActiveSavedId(null);
    setHistoryPast([]);
    setHistoryFuture([]);
    setDesign(fresh);
    scheduleAutoSave(fresh);
    navigateTo("editor");
  };

  const handleResetTemplate = () => {
    const tpl =
      NENGAJO_TEMPLATES.find((t) => t.id === design.templateId) || NENGAJO_TEMPLATES[0];
    const reset = cloneDesign(tpl.design);
    setHistoryPast((past) => [...past.slice(-24), cloneDesign(design)]);
    setHistoryFuture([]);
    setDesign(reset);
    scheduleAutoSave(reset);
    showToast("デザインを初期状態に戻しました。");
  };

  const handleSaveToLibrary = async () => {
    const now = Date.now();
    const id = activeSavedId || `nengajo_${now}`;
    const existing = savedItems.find((item) => item.id === id);
    const entry: SavedNengajo = {
      id,
      title: design.title.trim() || "マイ年賀状",
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
      design: cloneDesign(design),
    };
    await upsertSavedNengajo(entry);
    const refreshed = await listSavedNengajo();
    setSavedItems(refreshed);
    setActiveSavedId(id);
    showToast(`「${entry.title}」を保存した年賀状に残しました。`);
  };

  const handleEditSaved = (item: SavedNengajo) => {
    setActiveSavedId(item.id);
    setHistoryPast([]);
    setHistoryFuture([]);
    const loaded = cloneDesign(item.design);
    setDesign(loaded);
    scheduleAutoSave(loaded);
    navigateTo("editor");
  };

  const handleDuplicateSaved = async (item: SavedNengajo) => {
    const now = Date.now();
    const copy: SavedNengajo = {
      id: `nengajo_${now}`,
      title: `${item.title || "年賀状"}（コピー）`,
      createdAt: now,
      updatedAt: now,
      design: cloneDesign(item.design),
    };
    copy.design.title = copy.title;
    await upsertSavedNengajo(copy);
    const refreshed = await listSavedNengajo();
    setSavedItems(refreshed);
    showToast(`「${copy.title}」を複製しました。`);
  };

  const handleDeleteSaved = async (id: string) => {
    await deleteSavedNengajo(id);
    const refreshed = await listSavedNengajo();
    setSavedItems(refreshed);
    if (activeSavedId === id) {
      setActiveSavedId(null);
    }
    showToast("保存した年賀状を削除しました。");
  };

  const handlePreparePrint = (dataUrl: string) => {
    setPrintImageUrl(dataUrl);
    window.setTimeout(() => {
      window.print();
    }, 180);
  };

  return (
    <div className="min-h-screen flex flex-col washi-surface text-stone-900">
      {/* Print-only Hagaki sheet */}
      {printImageUrl && (
        <div className="print-only-sheet" aria-hidden="true">
          <img src={printImageUrl} alt="印刷用年賀状" />
        </div>
      )}

      {/* Main UI (hidden during print) */}
      <div className="no-print flex min-h-screen flex-col">
        {/* Top Bar (Clean 3-Zone Contract) */}
        <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
            {/* Zone 1: Brand Title */}
            <button
              type="button"
              onClick={() => navigateTo("home")}
              className="font-jp-serif text-lg font-bold tracking-tight text-red-800 whitespace-nowrap shrink-0 cursor-pointer sm:text-xl"
            >
              かんたん年賀状メーカー
            </button>

            {/* Zone 2: Desktop Single-Line Navigation Links */}
            <nav
              aria-label="メインメニュー"
              className="hidden lg:flex items-center gap-6 text-base font-medium text-stone-700"
            >
              {[
                { id: "home", label: "ホーム" },
                { id: "editor", label: "年賀状を作る" },
                { id: "templates", label: "デザイン一覧" },
                { id: "saved", label: "保存した年賀状" },
                { id: "guide", label: "使い方" },
              ].map((nav) => (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => navigateTo(nav.id as AppView)}
                  className={`py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    view === nav.id
                      ? "border-b-2 border-red-700 font-bold text-red-800"
                      : "hover:text-red-700"
                  }`}
                >
                  {nav.label}
                </button>
              ))}
            </nav>

            {/* Zone 3: Single Primary Action (Desktop) / Menu Toggle (Mobile) */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigateTo("templates")}
                className="hidden sm:inline-flex min-h-[44px] items-center justify-center rounded-xl bg-red-700 px-5 py-2 text-base font-bold text-white hover:bg-red-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                年賀状を作る
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label="メニューを開閉する"
                className="inline-flex lg:hidden min-h-[44px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-900 hover:bg-stone-50 cursor-pointer whitespace-nowrap"
              >
                {mobileMenuOpen ? (
                  <>
                    <X className="h-5 w-5" aria-hidden="true" />
                    <span>閉じる</span>
                  </>
                ) : (
                  <>
                    <Menu className="h-5 w-5" aria-hidden="true" />
                    <span>メニュー</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Mobile/Tablet Dropdown Navigation */}
          {mobileMenuOpen && (
            <nav
              aria-label="スマートフォン用メニュー"
              className="border-t border-stone-200 bg-white px-4 py-3 lg:hidden"
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[
                  { id: "home", label: "ホーム" },
                  { id: "editor", label: "年賀状を作る（編集画面）" },
                  { id: "templates", label: "デザイン一覧" },
                  { id: "saved", label: `保存した年賀状（${savedItems.length}件）` },
                  { id: "guide", label: "使い方" },
                ].map((nav) => (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => navigateTo(nav.id as AppView)}
                    className={`min-h-[48px] w-full rounded-xl px-4 py-2.5 text-left text-base font-bold cursor-pointer ${
                      view === nav.id
                        ? "bg-red-700 text-white"
                        : "border border-stone-200 bg-stone-50 text-stone-900 hover:bg-stone-100"
                    }`}
                  >
                    {nav.label}
                  </button>
                ))}
              </div>
            </nav>
          )}
        </header>

        {/* Accessibility Bar: UI Font Size Selector */}
        <div className="border-b border-stone-200 bg-[#f6f2ea]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
            <div className="text-sm font-medium text-stone-700">
              見やすい文字の大きさに切り替えられます
            </div>
            <div className="flex items-center gap-1.5" role="group" aria-label="画面の文字サイズ設定">
              <span className="text-sm font-bold text-stone-800 mr-1">文字サイズ：</span>
              {(
                [
                  { id: "standard", label: "標準" },
                  { id: "large", label: "大きい" },
                  { id: "xlarge", label: "特大" },
                ] as const
              ).map((sizeOpt) => (
                <button
                  key={sizeOpt.id}
                  type="button"
                  onClick={() => setUiTextSize(sizeOpt.id)}
                  aria-pressed={uiTextSize === sizeOpt.id}
                  className={`min-h-[38px] rounded-lg px-3 py-1 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    uiTextSize === sizeOpt.id
                      ? "bg-stone-900 text-white"
                      : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                  }`}
                >
                  {sizeOpt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Toast Notification */}
        {toastMessage && (
          <div
            role="status"
            className="mx-auto mt-4 w-full max-w-2xl px-4"
          >
            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-base font-bold text-emerald-950 shadow-sm">
              <span>{toastMessage}</span>
              <button
                type="button"
                onClick={() => setToastMessage(null)}
                className="min-h-[38px] rounded-lg border border-emerald-400 bg-white px-3 py-1 text-sm font-bold text-emerald-900 hover:bg-emerald-100 cursor-pointer whitespace-nowrap"
              >
                閉じる
              </button>
            </div>
          </div>
        )}

        {/* Active View Content */}
        <main className="flex-1">
          {view === "home" && (
            <HomeView
              savedCount={savedItems.length}
              hasDraft={hasDraft}
              onNavigate={navigateTo}
              onSelectTemplate={handleSelectTemplate}
              onResumeDraft={() => navigateTo("editor")}
            />
          )}

          {view === "templates" && (
            <TemplateGalleryView
              onSelectTemplate={handleSelectTemplate}
              onBackHome={() => navigateTo("home")}
            />
          )}

          {view === "editor" && (
            <EditorView
              design={design}
              canUndo={historyPast.length > 0}
              canRedo={historyFuture.length > 0}
              autoSaveText={autoSaveText}
              onUpdateDesign={handleUpdateDesign}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onSaveToLibrary={handleSaveToLibrary}
              onOpenExport={() => setExportTarget(cloneDesign(design))}
              onOpenTemplates={() => navigateTo("templates")}
              onResetTemplate={handleResetTemplate}
            />
          )}

          {view === "saved" && (
            <SavedView
              items={savedItems}
              onEdit={handleEditSaved}
              onDuplicate={handleDuplicateSaved}
              onDelete={handleDeleteSaved}
              onExportItem={(item) => setExportTarget(cloneDesign(item.design))}
              onGoTemplates={() => navigateTo("templates")}
              onBackHome={() => navigateTo("home")}
            />
          )}

          {view === "guide" && (
            <GuideView
              onStartCreating={() => navigateTo("templates")}
              onBackHome={() => navigateTo("home")}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="mt-14 border-t border-stone-200 bg-white py-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
            <div>
              <div className="font-jp-serif text-lg font-bold text-stone-900">
                かんたん年賀状メーカー
              </div>
              <p className="mt-0.5 text-sm text-stone-600">
                誰でも、かんたん。気持ちが伝わる年賀状。
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-base font-medium text-stone-700">
              <button
                type="button"
                onClick={() => setInfoModal("about")}
                className="min-h-[44px] px-2 hover:text-red-700 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                サービスについて
              </button>
              <button
                type="button"
                onClick={() => navigateTo("guide")}
                className="min-h-[44px] px-2 hover:text-red-700 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                利用方法
              </button>
              <button
                type="button"
                onClick={() => setInfoModal("privacy")}
                className="min-h-[44px] px-2 hover:text-red-700 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                プライバシーについて
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Export & Print Modal */}
      {exportTarget && (
        <ExportModal
          open={exportTarget !== null}
          design={exportTarget}
          onClose={() => setExportTarget(null)}
          onPreparePrint={handlePreparePrint}
        />
      )}

      {/* About / Privacy Info Modal */}
      {infoModal && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="info-modal-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 shadow-xl">
            <h2 id="info-modal-title" className="font-jp-serif text-2xl font-bold text-stone-900">
              {infoModal === "about" ? "サービスについて" : "プライバシーについて"}
            </h2>
            <div className="mt-4 space-y-3 text-base leading-relaxed text-stone-700">
              {infoModal === "about" ? (
                <>
                  <p>
                    「かんたん年賀状メーカー」は、アプリのインストールや会員登録なしで、スマートフォンやパソコンのブラウザから無料で年賀状を作成できるサービスです。
                  </p>
                  <p>
                    ご年配の方から若い世代まで、どなたでも迷わずに美しい日本の年賀状（はがきサイズ 100mm × 148mm）を作成・保存・印刷できるよう設計しています。
                  </p>
                </>
              ) : (
                <>
                  <p>
                    入力されたお名前・ご住所・お電話番号および追加されたお写真は、ご利用中の端末のブラウザ内（IndexedDB・LocalStorage）にのみ保存され、外部サーバーに保存・公開されることはありません。
                  </p>
                  <p>
                    ブラウザの閲覧履歴やキャッシュを削除すると保存中の年賀状データも消去されますので、完成後は「画像やPDFで保存」を行ってください。
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="min-h-[48px] rounded-xl bg-stone-900 px-6 py-2.5 text-base font-bold text-white hover:bg-stone-800 cursor-pointer"
              >
                閉じる
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
