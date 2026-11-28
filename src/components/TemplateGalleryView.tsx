import React, { useMemo, useState } from "react";
import { ArrowLeft, Check, Eye, X } from "lucide-react";
import type { NengajoTemplate, TemplateCategoryId } from "@/src/types/nengajo";
import { NENGAJO_TEMPLATES, TEMPLATE_CATEGORIES } from "@/src/data/templates";
import { NengajoCardPreview } from "@/src/components/NengajoCardPreview";

interface TemplateGalleryViewProps {
  onSelectTemplate: (template: NengajoTemplate) => void;
  onBackHome: () => void;
}

export function TemplateGalleryView({
  onSelectTemplate,
  onBackHome,
}: TemplateGalleryViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategoryId | "all">("all");
  const [orientationFilter, setOrientationFilter] = useState<"all" | "portrait" | "landscape" | "photo">("all");
  const [previewTemplate, setPreviewTemplate] = useState<NengajoTemplate | null>(null);

  const filtered = useMemo(() => {
    return NENGAJO_TEMPLATES.filter((t) => {
      if (selectedCategory !== "all" && t.category !== selectedCategory) return false;
      if (orientationFilter === "portrait" && t.design.orientation !== "portrait") return false;
      if (orientationFilter === "landscape" && t.design.orientation !== "landscape") return false;
      if (orientationFilter === "photo" && !t.design.hasPhotoArea) return false;
      return true;
    });
  }, [selectedCategory, orientationFilter]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <div className="text-sm font-bold text-red-700">STEP 1 · デザイン選び</div>
          <h1 className="mt-1 font-jp-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            年賀状デザイン一覧
          </h1>
          <p className="mt-1 text-base text-stone-600">
            お好きなデザインを選ぶと、文字や写真を自由に入れられます。画像をクリックすると大きく確認できます。
          </p>
        </div>

        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-base font-medium text-stone-800 hover:bg-stone-50 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>ホームへ戻る</span>
        </button>
      </div>

      {/* Category Filter Buttons */}
      <div className="mt-6 space-y-4">
        <div>
          <p className="mb-2 text-sm font-bold text-stone-700">テイスト・目的で絞り込む</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`min-h-[44px] rounded-xl px-4 py-2 text-base font-medium transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === "all"
                  ? "bg-red-700 text-white font-bold"
                  : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
              }`}
            >
              すべて（{NENGAJO_TEMPLATES.length}）
            </button>
            {TEMPLATE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-base font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat.id
                    ? "bg-red-700 text-white font-bold"
                    : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-stone-700 mr-1">向き・写真：</span>
          {[
            { id: "all", label: "すべて" },
            { id: "portrait", label: "縦向き" },
            { id: "landscape", label: "横向き" },
            { id: "photo", label: "写真入り枠あり" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setOrientationFilter(opt.id as typeof orientationFilter)}
              className={`min-h-[42px] rounded-xl px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                orientationFilter === opt.id
                  ? "bg-stone-900 text-white font-bold"
                  : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-5 text-sm font-medium text-stone-600 tabular-nums">
        {filtered.length}件のデザインが見つかりました
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-8 text-center">
          <p className="text-lg font-medium text-stone-800">
            この条件に合うデザインがありませんでした。
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setOrientationFilter("all");
            }}
            className="mt-4 min-h-[48px] rounded-xl bg-red-700 px-6 py-2.5 text-base font-bold text-white hover:bg-red-800 cursor-pointer"
          >
            すべてのデザインを表示する
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tpl) => {
            const catObj = TEMPLATE_CATEGORIES.find((c) => c.id === tpl.category);
            return (
              <div
                key={tpl.id}
                className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setPreviewTemplate(tpl)}
                    className="group relative w-full overflow-hidden rounded-lg bg-stone-50 cursor-pointer"
                    aria-label={`${tpl.name}を拡大プレビューする`}
                  >
                    <NengajoCardPreview design={tpl.design} />
                  </button>

                  <div className="mt-3 text-xs font-medium text-stone-500">
                    {catObj?.label} · {tpl.design.orientation === "portrait" ? "縦向き" : "横向き"}
                    {tpl.design.hasPhotoArea ? " · 写真入り" : ""}
                  </div>
                  <h2 className="mt-1 font-jp-serif text-xl font-bold text-stone-900">
                    {tpl.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                    {tpl.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setPreviewTemplate(tpl)}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-3 py-2 text-base font-medium text-stone-800 hover:bg-stone-50 cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>大きく見る</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTemplate(tpl)}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-base font-bold text-white hover:bg-red-800 cursor-pointer whitespace-nowrap"
                  >
                    <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>これを使う</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Large Preview Modal */}
      {previewTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tpl-preview-title"
        >
          <div className="my-auto w-full max-w-3xl rounded-2xl border border-stone-200 bg-[#fcfaf6] p-5 sm:p-8 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
              <h2 id="tpl-preview-title" className="font-jp-serif text-2xl font-bold text-stone-900">
                {previewTemplate.name}
              </h2>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-base font-medium text-stone-800 hover:bg-stone-100 cursor-pointer whitespace-nowrap"
              >
                <X className="h-5 w-5" aria-hidden="true" />
                <span>閉じる</span>
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
              <div className="md:col-span-7 flex justify-center">
                <div className="w-full max-w-[340px]">
                  <NengajoCardPreview design={previewTemplate.design} />
                </div>
              </div>
              <div className="md:col-span-5 flex flex-col gap-4">
                <p className="text-base leading-relaxed text-stone-700">
                  {previewTemplate.description}
                </p>
                <ul className="space-y-1.5 text-sm text-stone-700">
                  <li>・文字の内容や大きさはあとから自由に変更できます</li>
                  <li>・縦向き・横向きの切り替えもできます</li>
                  <li>・お好きな写真を後から追加できます</li>
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    const tpl = previewTemplate;
                    setPreviewTemplate(null);
                    onSelectTemplate(tpl);
                  }}
                  className="mt-2 min-h-[56px] w-full rounded-xl bg-red-700 px-5 py-3 text-lg font-bold text-white hover:bg-red-800 transition-colors cursor-pointer"
                >
                  このデザインで年賀状を作る
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
