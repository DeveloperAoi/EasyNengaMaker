import type { GreetingPreset } from "@/src/types/nengajo";

export const GREETING_CATEGORIES: Array<{
  id: GreetingPreset["category"];
  label: string;
  description: string;
}> = [
  { id: "general", label: "一般向け", description: "どなたにも送りやすい定番の挨拶" },
  { id: "formal", label: "丁寧・フォーマル", description: "目上の方や仕事関係にふさわしい表現" },
  { id: "family", label: "家族・親戚向け", description: "温かく思いやりのあるご挨拶" },
  { id: "friend", label: "友人向け", description: "親しみやすく明るいメッセージ" },
  { id: "health", label: "健康を気遣う文章", description: "相手の健康と幸せを願う優しい一言" },
];

export const GREETING_PRESETS: GreetingPreset[] = [
  {
    id: "gen-1",
    category: "general",
    label: "定番の挨拶（標準）",
    headline: "あけましておめでとうございます",
    subMessage: "本年もどうぞよろしくお願いいたします。\n皆様にとりまして幸多き一年となりますよう\n心よりお祈り申し上げます。",
  },
  {
    id: "gen-2",
    category: "general",
    label: "シンプルで温かい挨拶",
    headline: "謹賀新年",
    subMessage: "旧年中は大変お世話になりました。\n本年も変わらぬお付き合いのほど\nよろしくお願い申し上げます。",
  },
  {
    id: "gen-3",
    category: "general",
    label: "短め・すっきりした挨拶",
    headline: "賀正",
    subMessage: "新しい年が笑顔あふれる\n素晴らしい一年になりますように。\n本年もよろしくお願いいたします。",
  },
  {
    id: "form-1",
    category: "formal",
    label: "改まった新年のご挨拶",
    headline: "謹んで新年のお慶びを申し上げます",
    subMessage: "旧年中は格別のご厚情を賜り\n厚く御礼申し上げます。\n本年も変わらぬご指導ご鞭撻のほど\nよろしくお願い申し上げます。",
  },
  {
    id: "form-2",
    category: "formal",
    label: "仕事・取引先向け",
    headline: "謹賀新年",
    subMessage: "旧年中はひとかたならぬご愛顧を賜り\n誠にありがとうございました。\n皆様のご健勝とご発展を\n心よりお祈り申し上げます。",
  },
  {
    id: "form-3",
    category: "formal",
    label: "目上の方への丁寧な挨拶",
    headline: "恭賀新年",
    subMessage: "健やかに新春をお迎えのことと\nお慶び申し上げます。\n本年も相変わらぬご厚誼を賜りますよう\nお願い申し上げます。",
  },
  {
    id: "fam-1",
    category: "family",
    label: "家族・親戚への温かい挨拶",
    headline: "あけましておめでとうございます",
    subMessage: "皆様にとって笑顔あふれる一年に\nなりますように。\nご家族の皆様のご健康とご多幸を\nお祈り申し上げます。",
  },
  {
    id: "fam-2",
    category: "family",
    label: "近況と再会を願う挨拶",
    headline: "新春のお慶びを申し上げます",
    subMessage: "おかげさまで家族一同\n元気に新しい年を迎えました。\nお近くにお越しの際は\nぜひお立ち寄りください。",
  },
  {
    id: "fam-3",
    category: "family",
    label: "遠く離れた家族・親戚へ",
    headline: "あけましておめでとうございます",
    subMessage: "いつも温かく見守っていただき\nありがとうございます。\nまた元気にお会いできる日を\n家族みんなで楽しみにしております。",
  },
  {
    id: "fri-1",
    category: "friend",
    label: "親しい友人へ（明るく）",
    headline: "あけましておめでとう！",
    subMessage: "今年も楽しい一年にしましょう！\nまたお会いできる日を\n楽しみにしています。\n本年もどうぞよろしくね。",
  },
  {
    id: "fri-2",
    category: "friend",
    label: "おしゃれな英語＋日本語",
    headline: "Happy New Year",
    subMessage: "あけましておめでとうございます。\n笑顔いっぱいの楽しい一年になりますように。\n落ち着いたらぜひお茶でも行きましょう！",
  },
  {
    id: "fri-3",
    category: "friend",
    label: "久しぶりのご友人へ",
    headline: "あけましておめでとうございます",
    subMessage: "その後お変わりありませんか？\n離れていても元気で過ごしています。\n今年こそゆっくりお話しできると嬉しいです。",
  },
  {
    id: "hea-1",
    category: "health",
    label: "寒さを気遣う優しい挨拶",
    headline: "あけましておめでとうございます",
    subMessage: "寒い日が続きますので\nどうぞお身体を大切にご自愛ください。\n皆様のご健康とご多幸を\n心よりお祈り申し上げます。",
  },
  {
    id: "hea-2",
    category: "health",
    label: "ご長寿・健康を願う挨拶",
    headline: "寿",
    subMessage: "健やかなお正月をお迎えのことと\nお慶び申し上げます。\nお身体にお気をつけて\n明るく穏やかな一年をお過ごしください。",
  },
];
