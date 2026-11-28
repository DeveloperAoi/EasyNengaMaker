import React, { useMemo, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookmarkCheck,
  Check,
  Download,
  ImagePlus,
  LayoutTemplate,
  Palette,
  Printer,
  Redo2,
  RotateCcw,
  Sparkles,
  Trash2,
  Type as TypeIcon,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type {
  BackgroundStyle,
  FontKey,
  MotifType,
  NengajoDesign,
  PhotoAspect,
  PhotoShape,
  TextStyleConfig,
} from "@/src/types/nengajo";
import { GREETING_CATEGORIES, GREETING_PRESETS } from "@/src/data/greetings";
import { SUPPORTED_YEARS, getYearInfo } from "@/src/data/yearConfig";
import { NengajoCardPreview } from "@/src/components/NengajoCardPreview";
import { ConfirmModal } from "@/src/components/ConfirmModal";

type EditorTab = "text" | "style" | "photo" | "background";
type StyleTarget = "headlineStyle" | "bodyStyle" | "senderStyle";

interface EditorViewProps {
  design: NengajoDesign;
  canUndo: boolean;
  canRedo: boolean;
  autoSaveText: string;
  onUpdateDesign: (updater: (prev: NengajoDesign) => NengajoDesign) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSaveToLibrary: () => void;
  onOpenExport: () => void;
  onOpenTemplates: () => void;
  onResetTemplate: () => void;
}

const COLOR_SWATCHES = [
  { label: "墨色", value: "#1c1917" },
  { label: "朱赤", value: "#b91c1c" },
  { label: "深紅", value: "#991b1b" },
  { label: "金茶", value: "#92400e" },
  { label: "松葉", value: "#14532d" },
  { label: "濃紺", value: "#1e3a8a" },
];

const BG_COLOR_SWATCHES = [
  { label: "和紙クリーム", value: "#fdfbf7" },
  { label: "純白", value: "#ffffff" },
  { label: "淡金", value: "#fcf8ed" },
  { label: "淡桜", value: "#fff8f6" },
  { label: "雪白", value: "#f3f7fb" },
];

const BG_STYLE_OPTIONS: Array<{ id: BackgroundStyle; label: string }> = [
  { id: "washi-cream", label: "和紙風" },
  { id: "pure-white", label: "すっきり無地" },
  { id: "gold-dust", label: "金箔ちらし" },
  { id: "snow-mist", label: "冬・雪グラデ" },
  { id: "sakura-blush", label: "春・桜グラデ" },
  { id: "fuji-art", label: "富士山（水彩）" },
  { id: "sheep-art", label: "ひつじ（水彩）" },
];

const MOTIF_OPTIONS: Array<{ id: MotifType; label: string }> = [
  { id: "fuji-sunrise", label: "富士山と初日の出" },
  { id: "shochikubai", label: "松竹梅" },
  { id: "kadomatsu", label: "門松" },
  { id: "kagamimochi", label: "鏡餅" },
  { id: "ume", label: "梅の花" },
  { id: "tsuru", label: "鶴" },
  { id: "sensu", label: "扇子" },
  { id: "mizuhiki", label: "水引" },
  { id: "zodiac-sheep", label: "干支（ひつじ）" },
  { id: "snow-camellia", label: "雪景色と椿" },
  { id: "washi-seal", label: "朱印「寿」" },
  { id: "modern-sun", label: "モダン日の出" },
];

const FONT_OPTIONS: Array<{ id: FontKey; label: string }> = [
  { id: "serif", label: "明朝体（上品・定番）" },
  { id: "brush", label: "筆文字（お正月風）" },
  { id: "shippori", label: "細明朝（きれいめ）" },
  { id: "maru", label: "丸ゴシック（やさしい）" },
  { id: "sans", label: "ゴシック（くっきり）" },
];

export function EditorView({
  design,
  canUndo,
  canRedo,
  autoSaveText,
  onUpdateDesign,
  onUndo,
  onRedo,
  onSaveToLibrary,
  onOpenExport,
  onOpenTemplates,
  onResetTemplate,
}: EditorViewProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>("text");
  const [styleTarget, setStyleTarget] = useState<StyleTarget>("headlineStyle");
  const [greetingCat, setGreetingCat] = useState<
    "general" | "formal" | "family" | "friend" | "health"
  >("general");
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [confirmRemovePhoto, setConfirmRemovePhoto] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // AI Greeting generator states
  const [aiRelation, setAiRelation] = useState("親戚・ご家族");
  const [aiTone, setAiTone] = useState("温かく丁寧");
  const [aiNote, setAiNote] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<
    Array<{ title: string; headline: string; subMessage: string }>
  >([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredPresets = useMemo(
    () => GREETING_PRESETS.filter((g) => g.category === greetingCat),
    [greetingCat]
  );

  const currentTextStyle: TextStyleConfig = design[styleTarget];

  const updateTextStyle = (patch: Partial<TextStyleConfig>) => {
    onUpdateDesign((prev) => ({
      ...prev,
      [styleTarget]: {
        ...prev[styleTarget],
        ...patch,
      },
    }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setPhotoError(
        "このファイル形式には対応していません。JPEG、PNG、またはWebP形式の写真をお選びください。"
      );
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setPhotoError(
        "写真のサイズが大きすぎます（15MBまで）。別の写真をお試しください。"
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      if (!result) {
        setPhotoError("写真の読み込みに失敗しました。もう一度お試しください。");
        return;
      }
      onUpdateDesign((prev) => ({
        ...prev,
        hasPhotoArea: true,
        photo: {
          ...prev.photo,
          dataUrl: result,
          scale: 1,
          offsetX: 0,
          offsetY: 0,
        },
      }));
    };
    reader.onerror = () => {
      setPhotoError("写真を読み込めませんでした。別の写真でお試しください。");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleGenerateAiGreetings = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const yInfo = getYearInfo(design.yearNumber);
      const res = await fetch("/api/ai/greeting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          relationship: aiRelation,
          tone: aiTone,
          year: design.yearNumber,
          zodiacName: yInfo.zodiacLabel,
          extraNote: aiNote,
        }),
      });
      const data = (await res.json()) as {
        suggestions?: Array<{ title: string; headline: string; subMessage: string }>;
        error?: string;
      };
      if (!res.ok || !data.suggestions) {
        setAiError(
          data.error ||
            "挨拶文の作成ができませんでした。下の「例文ライブラリ」からお選びいただけます。"
        );
        return;
      }
      setAiSuggestions(data.suggestions);
    } catch {
      setAiError(
        "通信エラーが発生しました。インターネット接続をご確認いただくか、下の「例文ライブラリ」をご利用ください。"
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleYearChange = (nextYear: number) => {
    const nextInfo = getYearInfo(nextYear);
    onUpdateDesign((prev) => ({
      ...prev,
      yearNumber: nextYear,
      yearLine: nextInfo.defaultYearLine,
    }));
  };

  const previewWidthClass =
    design.orientation === "portrait"
      ? zoomPercent >= 120
        ? "max-w-[420px]"
        : zoomPercent <= 80
        ? "max-w-[260px]"
        : "max-w-[340px]"
      : zoomPercent >= 120
      ? "max-w-[540px]"
      : zoomPercent <= 80
      ? "max-w-[320px]"
      : "max-w-[440px]";

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-6 lg:py-8">
      {/* Top Toolbar: Step Info + Undo/Redo + AutoSave */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-bold text-red-700">STEP 2 · 編集画面</span>
          <span className="text-stone-300" aria-hidden="true">
            |
          </span>
          <span className="text-sm font-medium text-stone-700">{autoSaveText}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-800 hover:bg-stone-50 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>もとに戻す</span>
          </button>

          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-800 hover:bg-stone-50 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <Redo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>やり直す</span>
          </button>

          <button
            type="button"
            onClick={onOpenTemplates}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-800 hover:bg-stone-50 cursor-pointer whitespace-nowrap"
          >
            <LayoutTemplate className="h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>デザインを変える</span>
          </button>
        </div>
      </div>

      {/* Main Responsive 3-Zone Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* CENTER ON MOBILE FIRST, CENTER COLUMN ON DESKTOP: Live Preview */}
        <section
          className="order-1 lg:order-2 lg:col-span-5 flex flex-col items-center rounded-2xl border border-stone-200 bg-stone-100/75 p-4 sm:p-6"
          aria-label="年賀状リアルタイムプレビュー"
        >
          <div className="mb-4 flex w-full flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateDesign((prev) => ({
                    ...prev,
                    orientation: "portrait",
                  }))
                }
                className={`min-h-[42px] rounded-xl px-3.5 py-1.5 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  design.orientation === "portrait"
                    ? "bg-stone-900 text-white"
                    : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                }`}
              >
                縦向き
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateDesign((prev) => ({
                    ...prev,
                    orientation: "landscape",
                    writingMode: "horizontal",
                  }))
                }
                className={`min-h-[42px] rounded-xl px-3.5 py-1.5 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  design.orientation === "landscape"
                    ? "bg-stone-900 text-white"
                    : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                }`}
              >
                横向き
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoomPercent((z) => Math.max(80, z - 20))}
                className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-800 hover:bg-stone-50 cursor-pointer whitespace-nowrap"
              >
                <ZoomOut className="h-4 w-4" aria-hidden="true" />
                <span>縮小</span>
              </button>
              <span className="px-1.5 text-sm font-bold text-stone-700 tabular-nums">
                {zoomPercent}%
              </span>
              <button
                type="button"
                onClick={() => setZoomPercent((z) => Math.min(120, z + 20))}
                className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-800 hover:bg-stone-50 cursor-pointer whitespace-nowrap"
              >
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
                <span>拡大</span>
              </button>
            </div>
          </div>

          <div className={`w-full transition-all duration-200 ${previewWidthClass}`}>
            <NengajoCardPreview
              design={design}
              interactivePhoto={Boolean(design.photo.dataUrl)}
              onPhotoOffsetChange={(offsetX, offsetY) =>
                onUpdateDesign((prev) => ({
                  ...prev,
                  photo: { ...prev.photo, offsetX, offsetY },
                }))
              }
            />
          </div>

          <p className="mt-3 text-center text-sm text-stone-600">
            はがきサイズ（100mm × 148mm）リアルタイム表示
            {design.photo.dataUrl ? " · 写真は指やマウスで直接動かせます" : ""}
          </p>
        </section>

        {/* LEFT COLUMN ON DESKTOP, BELOW PREVIEW ON MOBILE: Editing Controls */}
        <section
          className="order-2 lg:order-1 lg:col-span-4 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"
          aria-label="編集メニュー"
        >
          {/* 4 Clear Tabs */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
            {[
              { id: "text", label: "1. 文章・名前", icon: TypeIcon },
              { id: "style", label: "2. 文字の調整", icon: Sparkles },
              { id: "photo", label: "3. 写真を入れる", icon: ImagePlus },
              { id: "background", label: "4. 背景・絵柄", icon: Palette },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as EditorTab)}
                  className={`flex min-h-[50px] items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-red-700 text-white shadow-xs"
                      : "border border-stone-300 bg-stone-50 text-stone-800 hover:bg-stone-100"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 border-t border-stone-200 pt-5">
            {/* TAB 1: TEXT & GREETINGS */}
            {activeTab === "text" && (
              <div className="space-y-5">
                <div>
                  <label htmlFor="card-title-input" className="block text-sm font-bold text-stone-800">
                    作品のタイトル（保存用）
                  </label>
                  <input
                    id="card-title-input"
                    type="text"
                    value={design.title}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({ ...prev, title: e.target.value }))
                    }
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-base text-stone-900"
                    placeholder="例：親戚用の年賀状"
                  />
                </div>

                <div>
                  <label htmlFor="headline-input" className="block text-sm font-bold text-stone-800">
                    メインの挨拶（大きな文字）
                  </label>
                  <input
                    id="headline-input"
                    type="text"
                    value={design.headline}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({ ...prev, headline: e.target.value }))
                    }
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-base text-stone-900"
                    placeholder="例：謹賀新年 / あけましておめでとうございます"
                  />
                </div>

                <div>
                  <label htmlFor="submessage-input" className="block text-sm font-bold text-stone-800">
                    サブメッセージ（添え書き）
                  </label>
                  <textarea
                    id="submessage-input"
                    rows={4}
                    value={design.subMessage}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({ ...prev, subMessage: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base leading-relaxed text-stone-900"
                    placeholder="例：本年もどうぞよろしくお願いいたします。"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="year-select" className="block text-sm font-bold text-stone-800">
                      年の切り替え
                    </label>
                    <select
                      id="year-select"
                      value={design.yearNumber}
                      onChange={(e) => handleYearChange(Number(e.target.value))}
                      className="mt-1.5 min-h-[48px] w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base text-stone-900"
                    >
                      {SUPPORTED_YEARS.map((y) => (
                        <option key={y.year} value={y.year}>
                          {y.year}年（{y.reiwaLabel}・{y.zodiacLabel}）
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="yearline-input" className="block text-sm font-bold text-stone-800">
                      元旦・日付の文字
                    </label>
                    <input
                      id="yearline-input"
                      type="text"
                      value={design.yearLine}
                      onChange={(e) =>
                        onUpdateDesign((prev) => ({ ...prev, yearLine: e.target.value }))
                      }
                      className="mt-1.5 min-h-[48px] w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base text-stone-900"
                    />
                  </div>
                </div>

                <div className="border-t border-stone-200 pt-4 space-y-3">
                  <div className="text-base font-bold text-stone-900">差出人の情報</div>
                  <div>
                    <label htmlFor="sender-name-input" className="block text-sm font-bold text-stone-800">
                      差出人のお名前
                    </label>
                    <textarea
                      id="sender-name-input"
                      rows={2}
                      value={design.senderName}
                      onChange={(e) =>
                        onUpdateDesign((prev) => ({ ...prev, senderName: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-base text-stone-900"
                      placeholder="例：山田 太郎・花子"
                    />
                  </div>
                  <div>
                    <label htmlFor="sender-addr-input" className="block text-sm font-bold text-stone-800">
                      ご住所・郵便番号
                    </label>
                    <input
                      id="sender-addr-input"
                      type="text"
                      value={design.senderAddress}
                      onChange={(e) =>
                        onUpdateDesign((prev) => ({ ...prev, senderAddress: e.target.value }))
                      }
                      className="mt-1.5 min-h-[48px] w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-base text-stone-900"
                      placeholder="例：〒100-0001 東京都千代田区..."
                    />
                  </div>
                  <div>
                    <label htmlFor="sender-phone-input" className="block text-sm font-bold text-stone-800">
                      お電話番号（任意）
                    </label>
                    <input
                      id="sender-phone-input"
                      type="tel"
                      value={design.senderPhone}
                      onChange={(e) =>
                        onUpdateDesign((prev) => ({ ...prev, senderPhone: e.target.value }))
                      }
                      className="mt-1.5 min-h-[48px] w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-base text-stone-900"
                      placeholder="載せない場合は空欄でかまいません"
                    />
                  </div>
                </div>

                {/* AI Greeting Generator */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-base font-bold text-amber-950">
                    <Sparkles className="h-5 w-5 text-amber-700 shrink-0" aria-hidden="true" />
                    <span>AIで挨拶文を自動で作る</span>
                  </div>
                  <p className="text-sm text-stone-700">
                    相手との関係と雰囲気を選ぶと、自然な挨拶文を提案します。
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="ai-relation" className="block text-xs font-bold text-stone-700">
                        贈る相手
                      </label>
                      <select
                        id="ai-relation"
                        value={aiRelation}
                        onChange={(e) => setAiRelation(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-900"
                      >
                        <option value="親戚・ご家族">親戚・ご家族</option>
                        <option value="ご友人・知人">ご友人・知人</option>
                        <option value="上司・お仕事関係">上司・お仕事関係</option>
                        <option value="恩師・目上の方">恩師・目上の方</option>
                        <option value="ご近所・地域の方">ご近所・地域の方</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="ai-tone" className="block text-xs font-bold text-stone-700">
                        文章の雰囲気
                      </label>
                      <select
                        id="ai-tone"
                        value={aiTone}
                        onChange={(e) => setAiTone(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-900"
                      >
                        <option value="温かく丁寧">温かく丁寧</option>
                        <option value="改まったフォーマル">改まったフォーマル</option>
                        <option value="明るく親しみやすい">明るく親しみやすい</option>
                        <option value="健康を気遣うやさしい表現">健康を気遣う表現</option>
                        <option value="短くシンプル">短くシンプル</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="ai-note" className="block text-xs font-bold text-stone-700">
                      伝えたい近況（あれば・任意）
                    </label>
                    <input
                      id="ai-note"
                      type="text"
                      value={aiNote}
                      onChange={(e) => setAiNote(e.target.value)}
                      placeholder="例：孫が生まれました / 今年も元気に過ごしています"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-900"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleGenerateAiGreetings}
                    className="min-h-[48px] w-full rounded-xl bg-amber-700 px-4 py-2.5 text-base font-bold text-white hover:bg-amber-800 disabled:opacity-60 cursor-pointer"
                  >
                    {aiLoading ? "挨拶文を考えています..." : "AIに挨拶文を提案してもらう"}
                  </button>

                  {aiError && (
                    <div className="rounded-xl border border-red-200 bg-white p-3 text-sm text-red-800">
                      {aiError}
                    </div>
                  )}

                  {aiSuggestions.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                      {aiSuggestions.map((item, idx) => (
                        <div key={idx} className="rounded-xl border border-amber-200 bg-white p-3">
                          <div className="text-xs font-bold text-amber-800">{item.title}</div>
                          <div className="mt-1 text-sm font-bold text-stone-900">{item.headline}</div>
                          <div className="mt-1 whitespace-pre-wrap text-sm text-stone-700">
                            {item.subMessage}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateDesign((prev) => ({
                                ...prev,
                                headline: item.headline,
                                subMessage: item.subMessage,
                              }))
                            }
                            className="mt-2.5 min-h-[42px] w-full rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-bold text-white hover:bg-stone-800 cursor-pointer"
                          >
                            この文章を年賀状に入れる
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Standard Greeting Preset Library */}
                <div className="border-t border-stone-200 pt-4">
                  <div className="text-base font-bold text-stone-900">
                    挨拶文・例文ライブラリ（押すだけで入力）
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {GREETING_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setGreetingCat(cat.id)}
                        className={`min-h-[40px] rounded-xl px-3 py-1.5 text-sm font-medium cursor-pointer whitespace-nowrap ${
                          greetingCat === cat.id
                            ? "bg-stone-900 text-white font-bold"
                            : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {filteredPresets.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          onUpdateDesign((prev) => ({
                            ...prev,
                            headline: preset.headline,
                            subMessage: preset.subMessage,
                          }))
                        }
                        className="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 text-left hover:border-red-400 hover:bg-red-50/40 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-red-700">{preset.label}</span>
                          <span className="text-xs font-bold text-stone-700">押して入力</span>
                        </div>
                        <div className="mt-1 text-sm font-bold text-stone-900">{preset.headline}</div>
                        <div className="mt-0.5 text-xs text-stone-600 line-clamp-2">
                          {preset.subMessage}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: TYPOGRAPHY & ALIGNMENT */}
            {activeTab === "style" && (
              <div className="space-y-5">
                {design.orientation === "portrait" && (
                  <div>
                    <div className="text-sm font-bold text-stone-800">文字の向き</div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDesign((prev) => ({ ...prev, writingMode: "horizontal" }))
                        }
                        className={`min-h-[46px] rounded-xl px-3 py-2 text-sm font-bold cursor-pointer ${
                          design.writingMode === "horizontal"
                            ? "bg-stone-900 text-white"
                            : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                        }`}
                      >
                        横書き
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDesign((prev) => ({ ...prev, writingMode: "vertical" }))
                        }
                        className={`min-h-[46px] rounded-xl px-3 py-2 text-sm font-bold cursor-pointer ${
                          design.writingMode === "vertical"
                            ? "bg-stone-900 text-white"
                            : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                        }`}
                      >
                        縦書き（和風）
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <div className="text-sm font-bold text-stone-800">調整する文字を選ぶ</div>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {[
                      { id: "headlineStyle", label: "メイン挨拶" },
                      { id: "bodyStyle", label: "メッセージ" },
                      { id: "senderStyle", label: "差出人" },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setStyleTarget(t.id as StyleTarget)}
                        className={`min-h-[46px] rounded-xl px-2 py-2 text-sm font-bold cursor-pointer whitespace-nowrap ${
                          styleTarget === t.id
                            ? "bg-red-700 text-white"
                            : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-stone-800">文字の大きさ</span>
                    <span className="text-sm font-bold text-stone-700 tabular-nums">
                      {currentTextStyle.fontSize}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateTextStyle({
                          fontSize: Math.max(10, currentTextStyle.fontSize - 2),
                        })
                      }
                      className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-4 py-1.5 text-sm font-bold text-stone-800 hover:bg-stone-50 cursor-pointer whitespace-nowrap"
                    >
                      小さく
                    </button>
                    <input
                      type="range"
                      min={10}
                      max={54}
                      value={currentTextStyle.fontSize}
                      onChange={(e) => updateTextStyle({ fontSize: Number(e.target.value) })}
                      aria-label="文字の大きさ"
                      className="h-3 flex-1 cursor-pointer accent-red-700"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateTextStyle({
                          fontSize: Math.min(54, currentTextStyle.fontSize + 2),
                        })
                      }
                      className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-4 py-1.5 text-sm font-bold text-stone-800 hover:bg-stone-50 cursor-pointer whitespace-nowrap"
                    >
                      大きく
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="font-family-select" className="block text-sm font-bold text-stone-800">
                    書体（フォント）
                  </label>
                  <select
                    id="font-family-select"
                    value={currentTextStyle.font}
                    onChange={(e) => updateTextStyle({ font: e.target.value as FontKey })}
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base text-stone-900"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="text-sm font-bold text-stone-800">文字の太さ</div>
                  <button
                    type="button"
                    onClick={() => updateTextStyle({ bold: !currentTextStyle.bold })}
                    className={`mt-2 min-h-[46px] w-full rounded-xl px-4 py-2 text-base font-bold transition-colors cursor-pointer ${
                      currentTextStyle.bold
                        ? "bg-stone-900 text-white"
                        : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                    }`}
                  >
                    {currentTextStyle.bold ? "太字になっています（標準に戻す）" : "太字にする"}
                  </button>
                </div>

                <div>
                  <div className="text-sm font-bold text-stone-800">文字の配置</div>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {[
                      { id: "left", label: "左揃え", Icon: AlignLeft },
                      { id: "center", label: "中央揃え", Icon: AlignCenter },
                      { id: "right", label: "右揃え", Icon: AlignRight },
                    ].map(({ id, label, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => updateTextStyle({ align: id as "left" | "center" | "right" })}
                        className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-sm font-bold cursor-pointer whitespace-nowrap ${
                          currentTextStyle.align === id
                            ? "bg-stone-900 text-white"
                            : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-bold text-stone-800">文字の色</div>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {COLOR_SWATCHES.map((sw) => (
                      <button
                        key={sw.value}
                        type="button"
                        onClick={() => updateTextStyle({ color: sw.value })}
                        className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium cursor-pointer ${
                          currentTextStyle.color.toLowerCase() === sw.value
                            ? "border-red-700 bg-red-50 font-bold text-stone-900"
                            : "border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                        }`}
                      >
                        <span
                          className="h-5 w-5 shrink-0 rounded-full border border-stone-300"
                          style={{ backgroundColor: sw.value }}
                        />
                        <span className="truncate">{sw.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <label htmlFor="custom-text-color" className="text-sm font-medium text-stone-700">
                      その他の色を選ぶ：
                    </label>
                    <input
                      id="custom-text-color"
                      type="color"
                      value={currentTextStyle.color}
                      onChange={(e) => updateTextStyle({ color: e.target.value })}
                      className="h-10 w-16 cursor-pointer rounded-lg border border-stone-300 bg-white p-1"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: PHOTO UPLOAD & POSITIONING */}
            {activeTab === "photo" && (
              <div className="space-y-5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />

                <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                  <p className="text-sm font-bold text-stone-900">
                    スマホの写真ライブラリやパソコンから写真を追加できます
                  </p>
                  <p className="mt-1 text-xs text-stone-600">
                    対応形式：JPEG・PNG・WebP
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-3 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-3 text-base font-bold text-white hover:bg-red-800 cursor-pointer"
                  >
                    <ImagePlus className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{design.photo.dataUrl ? "別の写真に差し替える" : "写真を選ぶ"}</span>
                  </button>

                  {!design.photo.dataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateDesign((prev) => ({
                          ...prev,
                          hasPhotoArea: !prev.hasPhotoArea,
                        }))
                      }
                      className="mt-2.5 min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100 cursor-pointer"
                    >
                      {design.hasPhotoArea ? "写真枠を非表示にする" : "写真枠だけ先に表示する"}
                    </button>
                  )}
                </div>

                {photoError && (
                  <div className="rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm font-medium text-red-900">
                    {photoError}
                  </div>
                )}

                {design.photo.dataUrl && (
                  <>
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-stone-800">写真の拡大・縮小</span>
                        <span className="text-sm font-bold text-stone-700 tabular-nums">
                          {Math.round(design.photo.scale * 100)}%
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDesign((prev) => ({
                              ...prev,
                              photo: {
                                ...prev.photo,
                                scale: Math.max(0.6, Number((prev.photo.scale - 0.1).toFixed(2))),
                              },
                            }))
                          }
                          className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-bold text-stone-800 hover:bg-stone-50 cursor-pointer whitespace-nowrap"
                        >
                          縮小
                        </button>
                        <input
                          type="range"
                          min={0.6}
                          max={2.4}
                          step={0.05}
                          value={design.photo.scale}
                          onChange={(e) =>
                            onUpdateDesign((prev) => ({
                              ...prev,
                              photo: { ...prev.photo, scale: Number(e.target.value) },
                            }))
                          }
                          aria-label="写真の拡大率"
                          className="h-3 flex-1 cursor-pointer accent-red-700"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDesign((prev) => ({
                              ...prev,
                              photo: {
                                ...prev.photo,
                                scale: Math.min(2.4, Number((prev.photo.scale + 0.1).toFixed(2))),
                              },
                            }))
                          }
                          className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-bold text-stone-800 hover:bg-stone-50 cursor-pointer whitespace-nowrap"
                        >
                          拡大
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-stone-800">写真の位置を動かす</div>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        <div />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDesign((prev) => ({
                              ...prev,
                              photo: {
                                ...prev.photo,
                                offsetY: Math.max(-60, prev.photo.offsetY - 5),
                              },
                            }))
                          }
                          className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-stone-300 bg-white px-2 py-2 text-sm font-bold text-stone-800 hover:bg-stone-50 cursor-pointer"
                        >
                          <ArrowUp className="h-4 w-4" aria-hidden="true" />
                          <span>上へ</span>
                        </button>
                        <div />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDesign((prev) => ({
                              ...prev,
                              photo: {
                                ...prev.photo,
                                offsetX: Math.max(-60, prev.photo.offsetX - 5),
                              },
                            }))
                          }
                          className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-stone-300 bg-white px-2 py-2 text-sm font-bold text-stone-800 hover:bg-stone-50 cursor-pointer"
                        >
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                          <span>左へ</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDesign((prev) => ({
                              ...prev,
                              photo: { ...prev.photo, offsetX: 0, offsetY: 0, scale: 1 },
                            }))
                          }
                          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-stone-300 bg-stone-50 px-2 py-2 text-sm font-bold text-stone-800 hover:bg-stone-100 cursor-pointer"
                        >
                          中央
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDesign((prev) => ({
                              ...prev,
                              photo: {
                                ...prev.photo,
                                offsetX: Math.min(60, prev.photo.offsetX + 5),
                              },
                            }))
                          }
                          className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-stone-300 bg-white px-2 py-2 text-sm font-bold text-stone-800 hover:bg-stone-50 cursor-pointer"
                        >
                          <span>右へ</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <div />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDesign((prev) => ({
                              ...prev,
                              photo: {
                                ...prev.photo,
                                offsetY: Math.min(60, prev.photo.offsetY + 5),
                              },
                            }))
                          }
                          className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-stone-300 bg-white px-2 py-2 text-sm font-bold text-stone-800 hover:bg-stone-50 cursor-pointer"
                        >
                          <ArrowDown className="h-4 w-4" aria-hidden="true" />
                          <span>下へ</span>
                        </button>
                        <div />
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-stone-800">写真の形（トリミング）</div>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {[
                          { id: "rounded", label: "角丸" },
                          { id: "rect", label: "四角" },
                          { id: "circle", label: "丸型" },
                        ].map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() =>
                              onUpdateDesign((prev) => ({
                                ...prev,
                                photo: { ...prev.photo, shape: s.id as PhotoShape },
                              }))
                            }
                            className={`min-h-[44px] rounded-xl px-3 py-2 text-sm font-bold cursor-pointer ${
                              design.photo.shape === s.id
                                ? "bg-stone-900 text-white"
                                : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                            }`}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-stone-800">写真の縦横比率</div>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {[
                          { id: "standard", label: "標準サイズ" },
                          { id: "square", label: "正方形" },
                          { id: "wide", label: "横長ワイド" },
                          { id: "tall", label: "縦長ポートレート" },
                        ].map((a) => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() =>
                              onUpdateDesign((prev) => ({
                                ...prev,
                                photo: { ...prev.photo, aspect: a.id as PhotoAspect },
                              }))
                            }
                            className={`min-h-[44px] rounded-xl px-3 py-2 text-sm font-bold cursor-pointer ${
                              design.photo.aspect === a.id
                                ? "bg-stone-900 text-white"
                                : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                            }`}
                          >
                            {a.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setConfirmRemovePhoto(true)}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-red-300 bg-white px-4 py-2.5 text-base font-bold text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-5 w-5" aria-hidden="true" />
                      <span>写真を削除する</span>
                    </button>
                  </>
                )}
              </div>
            )}

            {/* TAB 4: BACKGROUND & MOTIF */}
            {activeTab === "background" && (
              <div className="space-y-5">
                <div>
                  <div className="text-sm font-bold text-stone-800">背景の色</div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {BG_COLOR_SWATCHES.map((bg) => (
                      <button
                        key={bg.value}
                        type="button"
                        onClick={() =>
                          onUpdateDesign((prev) => ({ ...prev, bgColor: bg.value }))
                        }
                        className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium cursor-pointer ${
                          design.bgColor.toLowerCase() === bg.value
                            ? "border-red-700 bg-red-50 font-bold text-stone-900"
                            : "border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                        }`}
                      >
                        <span
                          className="h-5 w-5 shrink-0 rounded-full border border-stone-300"
                          style={{ backgroundColor: bg.value }}
                        />
                        <span className="truncate">{bg.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <label htmlFor="custom-bg-color" className="text-sm font-medium text-stone-700">
                      自由な背景色：
                    </label>
                    <input
                      id="custom-bg-color"
                      type="color"
                      value={design.bgColor}
                      onChange={(e) =>
                        onUpdateDesign((prev) => ({ ...prev, bgColor: e.target.value }))
                      }
                      className="h-10 w-16 cursor-pointer rounded-lg border border-stone-300 bg-white p-1"
                    />
                  </div>
                </div>

                <div>
                  <div className="text-sm font-bold text-stone-800">背景の質感・イラスト</div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {BG_STYLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onUpdateDesign((prev) => ({ ...prev, bgStyle: opt.id }))
                        }
                        className={`min-h-[44px] rounded-xl px-3 py-2 text-sm font-bold cursor-pointer ${
                          design.bgStyle === opt.id
                            ? "bg-stone-900 text-white"
                            : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-bold text-stone-800">お正月飾り・絵柄</div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {MOTIF_OPTIONS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          onUpdateDesign((prev) => ({
                            ...prev,
                            motif: m.id,
                            bgStyle:
                              prev.bgStyle === "fuji-art" || prev.bgStyle === "sheep-art"
                                ? "washi-cream"
                                : prev.bgStyle,
                          }))
                        }
                        className={`flex min-h-[44px] items-center justify-between gap-1 rounded-xl px-3 py-2 text-sm font-bold cursor-pointer ${
                          design.motif === m.id &&
                          design.bgStyle !== "fuji-art" &&
                          design.bgStyle !== "sheep-art"
                            ? "bg-red-700 text-white"
                            : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                        }`}
                      >
                        <span className="truncate">{m.label}</span>
                        {design.motif === m.id &&
                          design.bgStyle !== "fuji-art" &&
                          design.bgStyle !== "sheep-art" && (
                            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                          )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN ON DESKTOP, BOTTOM ON MOBILE: Save & Export Actions */}
        <aside
          className="order-3 lg:col-span-3 flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5"
          aria-label="保存・印刷メニュー"
        >
          <div>
            <div className="text-sm font-bold text-red-700">STEP 3 · 完成・保存</div>
            <h2 className="mt-1 font-jp-serif text-xl font-bold text-stone-900">
              保存と印刷
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              作業中の内容は自動で保存されます。完成したら画像やPDFで保存してください。
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenExport}
            className="flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-xl bg-red-700 px-5 py-3.5 text-lg font-bold text-white shadow-sm hover:bg-red-800 transition-colors cursor-pointer"
          >
            <Download className="h-6 w-6 shrink-0" aria-hidden="true" />
            <span>画像・PDFで保存する</span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-base font-bold text-white hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <Printer className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>印刷画面をひらく</span>
          </button>

          <button
            type="button"
            onClick={onSaveToLibrary}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border-2 border-amber-600 bg-amber-50 px-4 py-3 text-base font-bold text-amber-950 hover:bg-amber-100 transition-colors cursor-pointer"
          >
            <BookmarkCheck className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <span>保存した年賀状に残す</span>
          </button>

          <div className="border-t border-stone-200 pt-4">
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>入力内容を初期状態に戻す</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Confirmation Modals */}
      <ConfirmModal
        open={confirmRemovePhoto}
        title="写真を削除しますか？"
        message="年賀状に入れた写真を取り除きます。よろしいですか？"
        confirmLabel="写真を削除する"
        danger
        onCancel={() => setConfirmRemovePhoto(false)}
        onConfirm={() => {
          setConfirmRemovePhoto(false);
          onUpdateDesign((prev) => ({
            ...prev,
            hasPhotoArea: false,
            photo: { ...prev.photo, dataUrl: null, scale: 1, offsetX: 0, offsetY: 0 },
          }));
        }}
      />

      <ConfirmModal
        open={confirmReset}
        title="初期状態に戻しますか？"
        message="入力した挨拶文や写真、色の変更を最初の状態に戻します。よろしいですか？"
        confirmLabel="初期状態に戻す"
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false);
          onResetTemplate();
        }}
      />
    </div>
  );
}
