import React, { useEffect, useState } from "react";
import { Download, FileText, Image as ImageIcon, Printer, X } from "lucide-react";
import type { NengajoDesign } from "@/src/types/nengajo";
import { NengajoCardPreview } from "@/src/components/NengajoCardPreview";
import {
  downloadNengajoImage,
  downloadNengajoPdf,
  renderNengajoToDataUrl,
} from "@/src/utils/canvasExporter";

interface ExportModalProps {
  open: boolean;
  design: NengajoDesign;
  onClose: () => void;
  onPreparePrint: (printDataUrl: string) => void;
}

export function ExportModal({ open, design, onClose, onPreparePrint }: ExportModalProps) {
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (open) {
      setStatusMessage(null);
      setBusyAction(null);
    }
  }, [open]);

  if (!open) return null;

  const handleDownload = async (kind: "png" | "jpeg" | "pdf") => {
    setBusyAction(kind);
    setStatusMessage(null);
    try {
      if (kind === "pdf") {
        await downloadNengajoPdf(design);
        setStatusMessage({
          type: "success",
          text: "印刷用PDF（はがきサイズ 100mm×148mm）を保存しました。ダウンロードフォルダをご確認ください。",
        });
      } else {
        await downloadNengajoImage(design, kind);
        setStatusMessage({
          type: "success",
          text: `${kind === "png" ? "PNG" : "JPG"}画像を保存しました。端末の写真フォルダやダウンロードをご確認ください。`,
        });
      }
    } catch (err) {
      console.error("Export failed:", err);
      setStatusMessage({
        type: "error",
        text: "保存の準備中にエラーが起きました。写真や文字を確認して、もう一度お試しください。",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handlePrint = async () => {
    setBusyAction("print");
    setStatusMessage(null);
    try {
      const dataUrl = await renderNengajoToDataUrl(design, "png");
      onPreparePrint(dataUrl);
    } catch (err) {
      console.error("Print preparation failed:", err);
      setStatusMessage({
        type: "error",
        text: "印刷用の画像を作れませんでした。もう一度お試しください。",
      });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="my-auto w-full max-w-4xl rounded-2xl border border-stone-200 bg-[#fcfaf6] p-5 sm:p-8 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <h2 id="export-modal-title" className="font-jp-serif text-2xl font-bold text-stone-900">
              完成イメージの確認と保存・印刷
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              日本の郵便はがきサイズ（100mm × 148mm・{design.orientation === "portrait" ? "縦向き" : "横向き"}）で高画質出力します。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-base font-medium text-stone-800 hover:bg-stone-100 cursor-pointer whitespace-nowrap"
          >
            <X className="h-5 w-5" aria-hidden="true" />
            <span>閉じる</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12 items-start">
          <div className="md:col-span-6 flex flex-col items-center">
            <div className="w-full max-w-[300px] sm:max-w-[330px]">
              <NengajoCardPreview design={design} />
            </div>
            <p className="mt-3 text-center text-sm text-stone-600">
              文字切れや写真のズレがないかご確認ください
            </p>
          </div>

          <div className="md:col-span-6 flex flex-col gap-3.5">
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-sm font-bold text-stone-800">
                ご希望の保存方法をお選びください
              </p>
              <p className="mt-1 text-sm text-stone-600">
                ご自宅のプリンターやコンビニ印刷には「PDF」または「JPG」が便利です。
              </p>
            </div>

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => handleDownload("pdf")}
              className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl bg-red-700 px-5 py-3 text-left text-base font-bold text-white hover:bg-red-800 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <FileText className="h-6 w-6 shrink-0" aria-hidden="true" />
                <span>
                  {busyAction === "pdf" ? "PDFを作成しています..." : "印刷用PDFで保存する（おすすめ）"}
                </span>
              </span>
              <span className="text-sm font-normal text-red-100 whitespace-nowrap">はがき原寸</span>
            </button>

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => handleDownload("png")}
              className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl border border-stone-300 bg-white px-5 py-3 text-left text-base font-bold text-stone-900 hover:bg-stone-50 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <ImageIcon className="h-6 w-6 shrink-0 text-red-700" aria-hidden="true" />
                <span>{busyAction === "png" ? "PNGを作成しています..." : "PNG画像で保存する（高画質）"}</span>
              </span>
              <span className="text-sm font-normal text-stone-500 whitespace-nowrap">くっきり</span>
            </button>

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => handleDownload("jpeg")}
              className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl border border-stone-300 bg-white px-5 py-3 text-left text-base font-bold text-stone-900 hover:bg-stone-50 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <Download className="h-6 w-6 shrink-0 text-amber-700" aria-hidden="true" />
                <span>{busyAction === "jpeg" ? "JPGを作成しています..." : "JPG画像で保存する（写真向け）"}</span>
              </span>
              <span className="text-sm font-normal text-stone-500 whitespace-nowrap">LINE送信等</span>
            </button>

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handlePrint}
              className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl bg-stone-900 px-5 py-3 text-left text-base font-bold text-white hover:bg-stone-800 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <Printer className="h-6 w-6 shrink-0" aria-hidden="true" />
                <span>{busyAction === "print" ? "印刷画面を準備中..." : "この画面から印刷する"}</span>
              </span>
              <span className="text-sm font-normal text-stone-300 whitespace-nowrap">プリンター</span>
            </button>

            {statusMessage && (
              <div
                role="status"
                className={`mt-2 rounded-xl border p-4 text-sm font-medium leading-relaxed ${
                  statusMessage.type === "success"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                    : "border-red-300 bg-red-50 text-red-900"
                }`}
              >
                {statusMessage.text}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
