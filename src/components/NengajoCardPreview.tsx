import React, { useEffect, useRef, useState } from "react";
import type { FontKey, NengajoDesign } from "@/src/types/nengajo";
import { NengajoMotifSvg } from "@/src/components/NengajoMotifSvg";

export const BG_ART_URLS = {
  fuji: "/src/assets/images/bg_fuji_sunrise_1795866432204.jpg",
  sheep: "/src/assets/images/bg_sheep_pastel_1795866435277.jpg",
};

export function getFontFamilyCss(font: FontKey): string {
  switch (font) {
    case "serif":
      return '"Noto Serif JP", "Yu Mincho", serif';
    case "shippori":
      return '"Shippori Mincho", "Noto Serif JP", serif';
    case "maru":
      return '"Zen Maru Gothic", "Noto Sans JP", sans-serif';
    case "brush":
      return '"Yuji Syuku", "Shippori Mincho", serif';
    case "sans":
    default:
      return '"Noto Sans JP", "Hiragino Kaku Gothic ProN", sans-serif';
  }
}

interface NengajoCardPreviewProps {
  design: NengajoDesign;
  interactivePhoto?: boolean;
  onPhotoOffsetChange?: (offsetX: number, offsetY: number) => void;
  className?: string;
}

export function NengajoCardPreview({
  design,
  interactivePhoto = false,
  onPhotoOffsetChange,
  className = "",
}: NengajoCardPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
  } | null>(null);

  const isPortrait = design.orientation === "portrait";
  const baseWidth = isPortrait ? 400 : 592;
  const baseHeight = isPortrait ? 592 : 400;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setScale(rect.width / baseWidth);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, [baseWidth]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactivePhoto || !design.photo.dataUrl || !onPhotoOffsetChange) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: design.photo.offsetX,
      origOffsetY: design.photo.offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || !drag.active || !onPhotoOffsetChange) return;
    const dx = (e.clientX - drag.startX) / scale;
    const dy = (e.clientY - drag.startY) / scale;
    const nextX = Math.max(-60, Math.min(60, Math.round(drag.origOffsetX + dx * 0.45)));
    const nextY = Math.max(-60, Math.min(60, Math.round(drag.origOffsetY + dy * 0.45)));
    onPhotoOffsetChange(nextX, nextY);
  };

  const handlePointerUp = () => {
    if (dragStateRef.current) {
      dragStateRef.current.active = false;
    }
  };

  const showPhotoSlot = design.hasPhotoArea || Boolean(design.photo.dataUrl);
  const isVertical = design.writingMode === "vertical" && isPortrait;

  // Photo box dimensions inside 400x592 or 592x400 reference frame
  const getPhotoBoxStyle = (): React.CSSProperties => {
    let w = isPortrait ? 256 : 230;
    let h = isPortrait ? 176 : 210;

    if (design.photo.aspect === "square") {
      w = isPortrait ? 200 : 200;
      h = isPortrait ? 200 : 200;
    } else if (design.photo.aspect === "wide") {
      w = isPortrait ? 280 : 250;
      h = isPortrait ? 160 : 168;
    } else if (design.photo.aspect === "tall") {
      w = isPortrait ? 180 : 175;
      h = isPortrait ? 220 : 225;
    }

    const radius =
      design.photo.shape === "circle"
        ? "9999px"
        : design.photo.shape === "rounded"
        ? "14px"
        : "2px";

    if (design.photo.shape === "circle") {
      const size = Math.min(w, h);
      w = size;
      h = size;
    }

    return {
      width: `${w}px`,
      height: `${h}px`,
      borderRadius: radius,
    };
  };

  const alignToCss = (align: "left" | "center" | "right"): React.CSSProperties["textAlign"] => align;

  const renderBackgroundLayer = () => {
    if (design.bgStyle === "fuji-art") {
      return (
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${BG_ART_URLS.fuji})`,
            transform: "scale(1.12)",
          }}
        />
      );
    }
    if (design.bgStyle === "sheep-art") {
      return (
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${BG_ART_URLS.sheep})`,
            transform: "scale(1.22)",
          }}
        />
      );
    }

    let overlayCss: React.CSSProperties = {};
    if (design.bgStyle === "washi-cream") {
      overlayCss = {
        backgroundImage:
          "radial-gradient(rgba(180,145,90,0.08) 1px, transparent 0), radial-gradient(rgba(180,145,90,0.05) 1px, transparent 0)",
        backgroundSize: "18px 18px",
        backgroundPosition: "0 0, 9px 9px",
      };
    } else if (design.bgStyle === "gold-dust") {
      overlayCss = {
        backgroundImage:
          "radial-gradient(rgba(217,119,6,0.16) 1.5px, transparent 0), radial-gradient(rgba(234,179,8,0.12) 2px, transparent 0)",
        backgroundSize: "34px 34px",
        backgroundPosition: "4px 6px, 19px 21px",
      };
    } else if (design.bgStyle === "snow-mist") {
      overlayCss = {
        background: "linear-gradient(180deg, rgba(226,232,240,0.45) 0%, rgba(255,255,255,0.2) 60%)",
      };
    } else if (design.bgStyle === "sakura-blush") {
      overlayCss = {
        background: "linear-gradient(180deg, rgba(255,228,230,0.35) 0%, rgba(255,255,255,0.1) 65%)",
      };
    }

    return <div className="pointer-events-none absolute inset-0" style={overlayCss} />;
  };

  // Should we hide vector motif if full-bleed AI art already depicts fuji/sheep?
  // For fuji-art or sheep-art, keep vector motif off so artwork shines cleanly without double imagery.
  const showVectorMotif = design.bgStyle !== "fuji-art" && design.bgStyle !== "sheep-art";

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden shadow-md border border-stone-200 select-none ${className}`}
      style={{
        aspectRatio: isPortrait ? "100 / 148" : "148 / 100",
        backgroundColor: design.bgColor,
      }}
    >
      <div
        style={{
          width: `${baseWidth}px`,
          height: `${baseHeight}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          backgroundColor: design.bgColor,
        }}
        className="relative overflow-hidden"
      >
        {/* Background texture / art */}
        {renderBackgroundLayer()}

        {/* Crisp Vector Motif */}
        {showVectorMotif && (
          <NengajoMotifSvg
            motif={design.motif}
            orientation={design.orientation}
            yearNumber={design.yearNumber}
            accentColor={design.accentColor}
          />
        )}

        {/* Content Layer */}
        {isVertical ? (
          /* Vertical Japanese Layout (縦書き) */
          <div className="relative z-10 flex h-full w-full flex-col justify-between p-8">
            <div className="flex flex-1 flex-row-reverse items-start justify-between gap-4 pt-3">
              {/* Headline vertical column on the right */}
              <div
                style={{
                  writingMode: "vertical-rl",
                  textOrientation: "upright",
                  fontFamily: getFontFamilyCss(design.headlineStyle.font),
                  fontSize: `${design.headlineStyle.fontSize}px`,
                  color: design.headlineStyle.color,
                  fontWeight: design.headlineStyle.bold ? 700 : 400,
                  lineHeight: 1.25,
                  letterSpacing: "0.08em",
                }}
                className="max-h-[340px] shrink-0"
              >
                {design.headline}
              </div>

              {/* SubMessage vertical column */}
              <div
                style={{
                  writingMode: "vertical-rl",
                  fontFamily: getFontFamilyCss(design.bodyStyle.font),
                  fontSize: `${design.bodyStyle.fontSize}px`,
                  color: design.bodyStyle.color,
                  fontWeight: design.bodyStyle.bold ? 700 : 400,
                  lineHeight: 1.75,
                }}
                className="max-h-[310px] whitespace-pre-wrap pt-4"
              >
                {design.subMessage}
              </div>

              {/* Photo in vertical mode if added */}
              {showPhotoSlot && (
                <div
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  style={getPhotoBoxStyle()}
                  className={`relative shrink-0 self-center overflow-hidden border-2 border-stone-300/80 bg-stone-100/90 shadow-sm ${
                    interactivePhoto && design.photo.dataUrl ? "cursor-move" : ""
                  }`}
                >
                  {design.photo.dataUrl ? (
                    <img
                      src={design.photo.dataUrl}
                      alt="年賀状の写真"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover pointer-events-none"
                      style={{
                        transform: `translate(${design.photo.offsetX}%, ${design.photo.offsetY}%) scale(${design.photo.scale})`,
                      }}
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-3 text-center text-stone-500">
                      <span className="text-xs font-medium">写真エリア</span>
                    </div>
                  )}
                </div>
              )}

              {/* Sender vertical column on the left */}
              <div
                style={{
                  writingMode: "vertical-rl",
                  fontFamily: getFontFamilyCss(design.senderStyle.font),
                  fontSize: `${design.senderStyle.fontSize}px`,
                  color: design.senderStyle.color,
                  fontWeight: design.senderStyle.bold ? 700 : 400,
                  lineHeight: 1.6,
                }}
                className="self-end pb-14 whitespace-pre-wrap"
              >
                {design.yearLine ? `${design.yearLine}\n` : ""}
                {design.senderAddress ? `${design.senderAddress}\n` : ""}
                {design.senderPhone ? `電話 ${design.senderPhone}\n` : ""}
                {design.senderName}
              </div>
            </div>
          </div>
        ) : isPortrait ? (
          /* Horizontal Writing in Portrait Card (縦向き・横書き) */
          <div className="relative z-10 flex h-full w-full flex-col justify-between px-8 py-9">
            <div className="flex flex-col gap-3 pt-2">
              <div
                style={{
                  fontFamily: getFontFamilyCss(design.headlineStyle.font),
                  fontSize: `${design.headlineStyle.fontSize}px`,
                  color: design.headlineStyle.color,
                  fontWeight: design.headlineStyle.bold ? 700 : 400,
                  textAlign: alignToCss(design.headlineStyle.align),
                  lineHeight: 1.28,
                }}
                className="break-words"
              >
                {design.headline}
              </div>

              {showPhotoSlot && (
                <div className="my-1 flex justify-center">
                  <div
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    style={getPhotoBoxStyle()}
                    className={`relative overflow-hidden border-2 border-stone-300/80 bg-stone-100/90 shadow-sm ${
                      interactivePhoto && design.photo.dataUrl ? "cursor-move" : ""
                    }`}
                  >
                    {design.photo.dataUrl ? (
                      <img
                        src={design.photo.dataUrl}
                        alt="年賀状の写真"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover pointer-events-none"
                        style={{
                          transform: `translate(${design.photo.offsetX}%, ${design.photo.offsetY}%) scale(${design.photo.scale})`,
                        }}
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-stone-500">
                        <span className="text-sm font-medium">ここに写真が入ります</span>
                        <span className="mt-1 text-xs">「写真を入れる」から選べます</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div
                style={{
                  fontFamily: getFontFamilyCss(design.bodyStyle.font),
                  fontSize: `${design.bodyStyle.fontSize}px`,
                  color: design.bodyStyle.color,
                  fontWeight: design.bodyStyle.bold ? 700 : 400,
                  textAlign: alignToCss(design.bodyStyle.align),
                  lineHeight: 1.7,
                }}
                className="whitespace-pre-wrap break-words"
              >
                {design.subMessage}
              </div>

              {design.yearLine && (
                <div
                  style={{
                    fontFamily: getFontFamilyCss(design.bodyStyle.font),
                    fontSize: `${Math.max(11, design.bodyStyle.fontSize - 1)}px`,
                    color: design.bodyStyle.color,
                    textAlign: alignToCss(design.bodyStyle.align),
                  }}
                  className="opacity-85"
                >
                  {design.yearLine}
                </div>
              )}
            </div>

            {/* Sender Footer (kept clean above bottom motif) */}
            <div
              style={{
                fontFamily: getFontFamilyCss(design.senderStyle.font),
                fontSize: `${design.senderStyle.fontSize}px`,
                color: design.senderStyle.color,
                fontWeight: design.senderStyle.bold ? 700 : 400,
                textAlign: alignToCss(design.senderStyle.align),
                lineHeight: 1.55,
              }}
              className="mb-16 rounded-md bg-white/60 px-3 py-2 backdrop-blur-[1px]"
            >
              {design.senderAddress && <div>{design.senderAddress}</div>}
              {design.senderPhone && <div>TEL: {design.senderPhone}</div>}
              {design.senderName && (
                <div className="mt-0.5 text-[1.1em] font-semibold whitespace-pre-wrap">
                  {design.senderName}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Landscape Card Layout (横向き) */
          <div className="relative z-10 flex h-full w-full items-center gap-6 px-8 py-7">
            {showPhotoSlot && (
              <div className="flex shrink-0 items-center justify-center">
                <div
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  style={getPhotoBoxStyle()}
                  className={`relative overflow-hidden border-2 border-stone-300/80 bg-stone-100/90 shadow-sm ${
                    interactivePhoto && design.photo.dataUrl ? "cursor-move" : ""
                  }`}
                >
                  {design.photo.dataUrl ? (
                    <img
                      src={design.photo.dataUrl}
                      alt="年賀状の写真"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover pointer-events-none"
                      style={{
                        transform: `translate(${design.photo.offsetX}%, ${design.photo.offsetY}%) scale(${design.photo.scale})`,
                      }}
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-stone-500">
                      <span className="text-sm font-medium">写真エリア</span>
                      <span className="mt-1 text-xs">写真を追加できます</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col justify-between h-full py-2">
              <div className="flex flex-col gap-2.5">
                <div
                  style={{
                    fontFamily: getFontFamilyCss(design.headlineStyle.font),
                    fontSize: `${design.headlineStyle.fontSize}px`,
                    color: design.headlineStyle.color,
                    fontWeight: design.headlineStyle.bold ? 700 : 400,
                    textAlign: alignToCss(design.headlineStyle.align),
                    lineHeight: 1.25,
                  }}
                  className="break-words"
                >
                  {design.headline}
                </div>
                <div
                  style={{
                    fontFamily: getFontFamilyCss(design.bodyStyle.font),
                    fontSize: `${design.bodyStyle.fontSize}px`,
                    color: design.bodyStyle.color,
                    fontWeight: design.bodyStyle.bold ? 700 : 400,
                    textAlign: alignToCss(design.bodyStyle.align),
                    lineHeight: 1.65,
                  }}
                  className="whitespace-pre-wrap break-words"
                >
                  {design.subMessage}
                </div>
                {design.yearLine && (
                  <div
                    style={{
                      fontFamily: getFontFamilyCss(design.bodyStyle.font),
                      fontSize: `${Math.max(11, design.bodyStyle.fontSize - 1)}px`,
                      color: design.bodyStyle.color,
                      textAlign: alignToCss(design.bodyStyle.align),
                    }}
                    className="opacity-85"
                  >
                    {design.yearLine}
                  </div>
                )}
              </div>

              <div
                style={{
                  fontFamily: getFontFamilyCss(design.senderStyle.font),
                  fontSize: `${design.senderStyle.fontSize}px`,
                  color: design.senderStyle.color,
                  fontWeight: design.senderStyle.bold ? 700 : 400,
                  textAlign: alignToCss(design.senderStyle.align),
                  lineHeight: 1.5,
                }}
                className="rounded-md bg-white/65 px-3 py-2"
              >
                {design.senderAddress && <div>{design.senderAddress}</div>}
                {design.senderPhone && <div>TEL: {design.senderPhone}</div>}
                {design.senderName && (
                  <div className="mt-0.5 text-[1.08em] font-semibold whitespace-pre-wrap">
                    {design.senderName}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
