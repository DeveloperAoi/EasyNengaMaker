import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface GuideViewProps {
  onStartCreating: () => void;
  onBackHome: () => void;
}

export function GuideView({ onStartCreating, onBackHome }: GuideViewProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <h1 className="font-jp-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            かんたん年賀状メーカーの使い方
          </h1>
          <p className="mt-1 text-base text-stone-600">
            はじめての方でも数分で美しい年賀状が作れる手順をご案内します。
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

      {/* 3 Steps */}
      <section className="mt-8 space-y-5">
        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          <div className="text-sm font-bold text-red-700">STEP 1</div>
          <h2 className="mt-1 font-jp-serif text-xl font-bold text-stone-900">
            好きなデザインを選びましょう
          </h2>
          <p className="mt-2 text-base leading-relaxed text-stone-700">
            「デザイン一覧」から、和風、シンプル、かわいい、写真入り、文字が大きいタイプなどお好きなデザインを選びます。「大きく見る」で細部を確認することもできます。
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          <div className="text-sm font-bold text-red-700">STEP 2</div>
          <h2 className="mt-1 font-jp-serif text-xl font-bold text-stone-900">
            名前やメッセージを入力しましょう
          </h2>
          <p className="mt-2 text-base leading-relaxed text-stone-700">
            「文章・名前」から、挨拶文・お名前・ご住所を入力します。文章を考えるのが難しいときは、「例文ライブラリ」を押すだけで自然な挨拶文が自動で入ります。スマホ内の写真も「写真を入れる」から簡単に追加し、大きさや位置を調整できます。間違えても「もとに戻す」ボタンでいつでも戻せます。
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          <div className="text-sm font-bold text-red-700">STEP 3</div>
          <h2 className="mt-1 font-jp-serif text-xl font-bold text-stone-900">
            完成したら保存しましょう
          </h2>
          <p className="mt-2 text-base leading-relaxed text-stone-700">
            「画像・PDFで保存する」ボタンを押すと、完成イメージを最終確認できます。ご自宅のプリンターで印刷する場合は「印刷用PDF」または「この画面から印刷する」をお選びください。LINEやメールで送る場合は「JPG画像」や「PNG画像」が便利です。
          </p>
        </div>
      </section>

      {/* Helpful FAQ */}
      <section className="mt-10 space-y-4">
        <h2 className="font-jp-serif text-2xl font-bold text-stone-900">
          よくあるご質問
        </h2>

        <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-5">
          <div>
            <h3 className="text-lg font-bold text-stone-900">
              Q. 会員登録やアプリのインストールは必要ですか？
            </h3>
            <p className="mt-1.5 text-base text-stone-700">
              いいえ、不要です。無料でそのままブラウザからすべての基本機能をご利用いただけます。
            </p>
          </div>

          <div className="border-t border-stone-100 pt-4">
            <h3 className="text-lg font-bold text-stone-900">
              Q. 画面の文字が小さくて見づらいときは？
            </h3>
            <p className="mt-1.5 text-base text-stone-700">
              画面上部の「文字の大きさ」で、「標準」「大きい」「特大」の3段階にいつでも切り替えられます。
            </p>
          </div>

          <div className="border-t border-stone-100 pt-4">
            <h3 className="text-lg font-bold text-stone-900">
              Q. 印刷のサイズはどうなっていますか？
            </h3>
            <p className="mt-1.5 text-base text-stone-700">
              日本の郵便はがきサイズ（100mm × 148mm）に正確に合わせて作成されます。プリンター印刷時は用紙サイズを「はがき」に設定して印刷してください。
            </p>
          </div>

          <div className="border-t border-stone-100 pt-4">
            <h3 className="text-lg font-bold text-stone-900">
              Q. プライバシーや入力した住所・写真は安全ですか？
            </h3>
            <p className="mt-1.5 text-base text-stone-700">
              ご入力いただいたお名前・ご住所・お写真は、お使いの端末のブラウザ内部にのみ保存され、無断で外部に公開されることはありません。AI挨拶文作成を使う場合も、お名前や住所や写真は送信せず、選んだ雰囲気のみを使用します。
            </p>
          </div>
        </div>
      </section>

      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={onStartCreating}
          className="inline-flex min-h-[56px] items-center gap-2.5 rounded-xl bg-red-700 px-8 py-3.5 text-lg font-bold text-white hover:bg-red-800 cursor-pointer"
        >
          <span>さっそく年賀状を作る</span>
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
