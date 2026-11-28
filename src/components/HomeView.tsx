import React from "react";
import { ArrowRight, Bookmark, BookOpen, LayoutGrid, Sparkles } from "lucide-react";
import type { AppView, NengajoTemplate } from "@/src/types/nengajo";
import { NENGAJO_TEMPLATES } from "@/src/data/templates";
import { NengajoCardPreview } from "@/src/components/NengajoCardPreview";

interface HomeViewProps {
  savedCount: number;
  hasDraft: boolean;
  onNavigate: (view: AppView) => void;
  onSelectTemplate: (template: NengajoTemplate) => void;
  onResumeDraft: () => void;
}

const FEATURED_IDS = [
  "trad-fuji",
  "cute-sheep-art",
  "sen-big-clear",
  "photo-ume-frame",
];

export function HomeView({
  savedCount,
  hasDraft,
  onNavigate,
  onSelectTemplate,
  onResumeDraft,
}: HomeViewProps) {
  const featured = NENGAJO_TEMPLATES.filter((t) => FEATURED_IDS.includes(t.id));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Hero Section */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center gap-6 lg:col-span-7">
          <div className="text-sm font-medium text-red-800 tracking-wide">
            会員登録不要 · スマホ・パソコン対応 · 2027年（令和9年・未年）対応
          </div>

          <h1
            className="font-jp-serif text-3xl font-bold leading-tight text-stone-900 sm:text-4xl lg:text-5xl"
            style={{ textWrap: "balance" }}
          >
            かんたん年賀状メーカー
          </h1>

          <p className="max-w-xl text-lg leading-relaxed text-stone-700">
            誰でも、かんたん。気持ちが伝わる年賀状。
            <br />
            好きなデザインを選んで、世界にひとつだけの年賀状を作りましょう。
          </p>

          {/* Primary & Secondary Action Buttons (Large, clear Japanese labels) */}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => onNavigate("templates")}
              className="inline-flex min-h-[58px] items-center justify-center gap-3 rounded-xl bg-red-700 px-7 py-3.5 text-lg font-bold text-white shadow-sm hover:bg-red-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="h-6 w-6 shrink-0" aria-hidden="true" />
              <span>年賀状を作る</span>
              <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </button>

            {hasDraft && (
              <button
                type="button"
                onClick={onResumeDraft}
                className="inline-flex min-h-[58px] items-center justify-center gap-2.5 rounded-xl border-2 border-amber-600 bg-amber-50 px-6 py-3.5 text-base font-bold text-amber-950 hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>前回の続きから編集する</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onNavigate("templates")}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-3 text-base font-medium text-stone-900 hover:bg-stone-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LayoutGrid className="h-5 w-5 text-red-700 shrink-0" aria-hidden="true" />
              <span>デザインを探す</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("saved")}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-3 text-base font-medium text-stone-900 hover:bg-stone-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Bookmark className="h-5 w-5 text-amber-700 shrink-0" aria-hidden="true" />
              <span>保存した年賀状（{savedCount}）</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("guide")}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-3 text-base font-medium text-stone-900 hover:bg-stone-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="h-5 w-5 text-stone-700 shrink-0" aria-hidden="true" />
              <span>使い方を見る</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-full min-h-[260px] overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-sm">
            <img
              src="/src/assets/images/hero_nengajo_showcase_1795866431682.jpg"
              alt="和紙や水引が添えられた美しい日本の年賀状"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 3-Step Guide Section */}
      <section className="mt-14 border-t border-stone-200 pt-10" aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="font-jp-serif text-2xl font-bold text-stone-900 sm:text-3xl">
          はじめてでも安心。3ステップで完成します
        </h2>
        <p className="mt-2 text-base text-stone-600">
          難しい操作はいりません。順番に進めるだけで、きれいな年賀状が作れます。
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <div className="text-sm font-bold text-red-700">STEP 1</div>
            <h3 className="mt-2 font-jp-serif text-xl font-bold text-stone-900">
              好きなデザインを選びましょう
            </h3>
            <p className="mt-2 text-base text-stone-700 leading-relaxed">
              和風、かわいい干支、写真入り、文字が大きいタイプなど30種類のデザインから選べます。
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <div className="text-sm font-bold text-red-700">STEP 2</div>
            <h3 className="mt-2 font-jp-serif text-xl font-bold text-stone-900">
              名前やメッセージを入力しましょう
            </h3>
            <p className="mt-2 text-base text-stone-700 leading-relaxed">
              挨拶の例文をワンクリックで入力できます。スマホの写真もかんたんに入れられます。
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <div className="text-sm font-bold text-red-700">STEP 3</div>
            <h3 className="mt-2 font-jp-serif text-xl font-bold text-stone-900">
              完成したら保存しましょう
            </h3>
            <p className="mt-2 text-base text-stone-700 leading-relaxed">
              はがきサイズのPDFや写真（PNG・JPG）で保存したり、そのまま印刷できます。
            </p>
          </div>
        </div>
      </section>

      {/* Featured Templates */}
      <section className="mt-14 border-t border-stone-200 pt-10" aria-labelledby="featured-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="featured-heading" className="font-jp-serif text-2xl font-bold text-stone-900 sm:text-3xl">
              人気の年賀状デザイン
            </h2>
            <p className="mt-1 text-base text-stone-600">
              気になるデザインをクリックすると、すぐに編集をはじめられます。
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("templates")}
            className="min-h-[48px] rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-base font-bold text-stone-900 hover:bg-stone-50 cursor-pointer whitespace-nowrap"
          >
            すべてのデザインを見る（{NENGAJO_TEMPLATES.length}種類）
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onSelectTemplate(tpl)}
                  className="w-full cursor-pointer rounded-lg overflow-hidden focus-visible:outline-red-700"
                  aria-label={`${tpl.name}を選んで編集する`}
                >
                  <NengajoCardPreview design={tpl.design} />
                </button>
                <h3 className="mt-3 font-jp-serif text-lg font-bold text-stone-900">{tpl.name}</h3>
                <p className="mt-1 text-sm text-stone-600">{tpl.description}</p>
              </div>
              <button
                type="button"
                onClick={() => onSelectTemplate(tpl)}
                className="mt-4 min-h-[48px] w-full rounded-xl bg-red-700 px-4 py-2.5 text-base font-bold text-white hover:bg-red-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                このデザインで作る
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
