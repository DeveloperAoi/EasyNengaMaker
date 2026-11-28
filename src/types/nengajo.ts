export type TemplateCategoryId =
  | "traditional"
  | "simple"
  | "stylish"
  | "cute"
  | "photo"
  | "business"
  | "family"
  | "friend"
  | "senior"
  | "modern";

export type MotifType =
  | "fuji-sunrise"
  | "shochikubai"
  | "kadomatsu"
  | "kagamimochi"
  | "ume"
  | "tsuru"
  | "sensu"
  | "mizuhiki"
  | "zodiac-sheep"
  | "snow-camellia"
  | "washi-seal"
  | "modern-sun";

export type BackgroundStyle =
  | "washi-cream"
  | "pure-white"
  | "gold-dust"
  | "snow-mist"
  | "sakura-blush"
  | "fuji-art"
  | "sheep-art";

export type FontKey = "serif" | "sans" | "maru" | "brush" | "shippori";
export type TextAlign = "left" | "center" | "right";
export type Orientation = "portrait" | "landscape";
export type WritingMode = "horizontal" | "vertical";
export type PhotoShape = "rect" | "rounded" | "circle";
export type PhotoAspect = "standard" | "square" | "wide" | "tall";
export type UiTextSize = "standard" | "large" | "xlarge";

export interface TextStyleConfig {
  fontSize: number; // relative scale points on postcard (e.g. headline 24-52, body 13-24, sender 11-20)
  color: string;
  font: FontKey;
  bold: boolean;
  align: TextAlign;
}

export interface PhotoConfig {
  dataUrl: string | null;
  scale: number; // 0.6 to 2.4
  offsetX: number; // -50 to 50 (%)
  offsetY: number; // -50 to 50 (%)
  shape: PhotoShape;
  aspect: PhotoAspect;
}

export interface NengajoDesign {
  templateId: string;
  title: string;
  orientation: Orientation;
  writingMode: WritingMode;
  yearNumber: number; // e.g., 2027
  headline: string;
  subMessage: string;
  yearLine: string;
  senderName: string;
  senderAddress: string;
  senderPhone: string;
  headlineStyle: TextStyleConfig;
  bodyStyle: TextStyleConfig;
  senderStyle: TextStyleConfig;
  bgColor: string;
  bgStyle: BackgroundStyle;
  motif: MotifType;
  accentColor: string;
  hasPhotoArea: boolean;
  photo: PhotoConfig;
}

export interface NengajoTemplate {
  id: string;
  name: string;
  category: TemplateCategoryId;
  description: string;
  design: NengajoDesign;
}

export interface SavedNengajo {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  design: NengajoDesign;
}

export interface GreetingPreset {
  id: string;
  category: "general" | "formal" | "family" | "friend" | "health";
  label: string;
  headline: string;
  subMessage: string;
}

export type AppView = "home" | "templates" | "editor" | "saved" | "guide";
