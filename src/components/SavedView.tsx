import React, { useState } from "react";
import { ArrowLeft, Copy, Download, Edit3, Trash2 } from "lucide-react";
import type { SavedNengajo } from "@/src/types/nengajo";
import { NengajoCardPreview } from "@/src/components/NengajoCardPreview";
import { ConfirmModal } from "@/src/components/ConfirmModal";

interface SavedViewProps {
  items: SavedNengajo[];
  onEdit: (item: SavedNengajo) => void;
  onDuplicate: (item: SavedNengajo) => void;
  onDelete: (id: string) => void;
  onExportItem: (item: SavedNengajo) => void;
  onGoTemplates: () => void;
  onBackHome: () => void;
}

export function SavedView({
  items,
  onEdit,
  onDuplicate,
  onDelete,
  onExportItem,
  onGoTemplates,
  onBackHome,
}: SavedViewProps) {
  const [deleteTarget, setDeleteTarget] = useState<SavedNengajo | null>(null);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <h1 className="font-jp-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            保存した年賀状
          </h1>
          <p className="mt-1 text-base text-stone-600">
            保存した年賀状の確認、再編集、複製、画像やPDFへの書き出しができます。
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

      {/* Clear Browser Storage Notice */}
      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm leading-relaxed text-amber-950">
        <strong>保存についての大切なご案内：</strong>
        保存した年賀状は、今お使いのスマートフォンやパソコンのブラウザの中に保存されています。会員登録は不要ですが、ブラウザの履歴やデータを消去すると保存内容も消える場合がありますので、完成した年賀状は「画像・PDFで保存」から端末にも保存しておくことをおすすめします。
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-8 text-center">
          <p className="text-lg font-bold text-stone-900">
            まだ保存された年賀状がありません
          </p>
          <p className="mt-2 text-base text-stone-600">
            デザインを選んで年賀状を作成し、「保存した年賀状に残す」を押すとここに表示されます。
          </p>
          <button
            type="button"
            onClick={onGoTemplates}
            className="mt-5 min-h-[52px] rounded-xl bg-red-700 px-6 py-3 text-base font-bold text-white hover:bg-red-800 cursor-pointer"
          >
            年賀状を作りに行く
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5"
            >
              <div>
                <div className="mx-auto max-w-[240px]">
                  <NengajoCardPreview design={item.design} />
                </div>
                <h2 className="mt-4 font-jp-serif text-xl font-bold text-stone-900">
                  {item.title || "無題の年賀状"}
                </h2>
                <div className="mt-1 text-sm text-stone-500 tabular-nums">
                  保存日時：{new Date(item.updatedAt).toLocaleString("ja-JP")}
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-2.5 text-base font-bold text-white hover:bg-red-800 cursor-pointer"
                >
                  <Edit3 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>編集を続ける</span>
                </button>

                <button
                  type="button"
                  onClick={() => onExportItem(item)}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-base font-bold text-stone-900 hover:bg-stone-50 cursor-pointer"
                >
                  <Download className="h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                  <span>画像・PDFで保存</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onDuplicate(item)}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50 cursor-pointer"
                  >
                    <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>複製する</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>削除する</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        title="保存した年賀状を削除しますか？"
        message={`「${deleteTarget?.title || "無題の年賀状"}」を削除すると元に戻せません。よろしいですか？`}
        confirmLabel="削除する"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDelete(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
