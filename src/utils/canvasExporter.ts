import { jsPDF } from "jspdf";
import type { NengajoDesign } from "@/src/types/nengajo";
import { buildMotifSvgMarkup } from "@/src/components/NengajoMotifSvg";
import { BG_ART_URLS, getFontFamilyCss } from "@/src/components/NengajoCardPreview";

// 300 DPI for Japanese Hagaki postcard (100mm x 148mm)
const HAGAKI_WIDTH_PX = 1181;
const HAGAKI_HEIGHT_PX = 1748;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`画像の読み込みに失敗しました: ${src}`));
    img.src = src;
  });
}

function wrapJapaneseLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para) {
      lines.push("");
      continue;
    }
    let current = "";
    for (const ch of Array.from(para)) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function drawHorizontalBlock(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  xLeft: number,
  xWidth: number,
  startY: number,
  lineHeight: number,
  align: "left" | "center" | "right"
): number {
  ctx.textBaseline = "top";
  ctx.textAlign = align;
  const anchorX =
    align === "center" ? xLeft + xWidth / 2 : align === "right" ? xLeft + xWidth : xLeft;

  let y = startY;
  for (const line of lines) {
    ctx.fillText(line, anchorX, y);
    y += lineHeight;
  }
  return y;
}

function drawVerticalColumnText(
  ctx: CanvasRenderingContext2D,
  text: string,
  startRightX: number,
  startY: number,
  maxHeight: number,
  fontSize: number,
  lineGap: number
) {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const stepY = fontSize * 1.18;
  const colStepX = fontSize + lineGap;

  let colX = startRightX - fontSize / 2;
  let curY = startY + fontSize / 2;

  const rotateChars = new Set(["ー", "−", "―", "〜", "（", "）", "「", "」", "『", "』"]);
  const punctOffsetChars = new Set(["、", "。"]);

  const paragraphs = text.split("\n");
  for (let p = 0; p < paragraphs.length; p++) {
    const chars = Array.from(paragraphs[p]);
    for (const ch of chars) {
      if (curY + fontSize / 2 > startY + maxHeight) {
        colX -= colStepX;
        curY = startY + fontSize / 2;
      }
      if (rotateChars.has(ch)) {
        ctx.save();
        ctx.translate(colX, curY);
        ctx.rotate(Math.PI / 2);
        ctx.fillText(ch, 0, 0);
        ctx.restore();
      } else if (punctOffsetChars.has(ch)) {
        ctx.fillText(ch, colX + fontSize * 0.25, curY - fontSize * 0.22);
      } else {
        ctx.fillText(ch, colX, curY);
      }
      curY += stepY;
    }
    if (p < paragraphs.length - 1) {
      colX -= colStepX;
      curY = startY + fontSize / 2;
    }
  }
}

export async function renderNengajoToCanvas(design: NengajoDesign): Promise<HTMLCanvasElement> {
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed even if font readiness check errors
    }
  }

  const isPortrait = design.orientation === "portrait";
  const width = isPortrait ? HAGAKI_WIDTH_PX : HAGAKI_HEIGHT_PX;
  const height = isPortrait ? HAGAKI_HEIGHT_PX : HAGAKI_WIDTH_PX;
  const baseW = isPortrait ? 400 : 592;
  const scaleFactor = width / baseW;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("キャンバスの初期化に失敗しました。");
  }

  // 1. Base background fill
  ctx.fillStyle = design.bgColor || "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // 2. Background Art / Texture
  if (design.bgStyle === "fuji-art" || design.bgStyle === "sheep-art") {
    const artUrl = design.bgStyle === "fuji-art" ? BG_ART_URLS.fuji : BG_ART_URLS.sheep;
    const zoom = design.bgStyle === "fuji-art" ? 1.12 : 1.22;
    try {
      const artImg = await loadImage(artUrl);
      const coverScale = Math.max(width / artImg.width, height / artImg.height) * zoom;
      const drawW = artImg.width * coverScale;
      const drawH = artImg.height * coverScale;
      ctx.drawImage(artImg, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
    } catch {
      // fall back silently to solid color
    }
  } else if (design.bgStyle === "washi-cream" || design.bgStyle === "gold-dust") {
    const dotCount = design.bgStyle === "gold-dust" ? 140 : 220;
    ctx.save();
    for (let i = 0; i < dotCount; i++) {
      const rx = ((i * 73 + 17) % 1000) / 1000 * width;
      const ry = ((i * 137 + 41) % 1000) / 1000 * height;
      ctx.fillStyle =
        design.bgStyle === "gold-dust"
          ? i % 2 === 0
            ? "rgba(217,119,6,0.16)"
            : "rgba(234,179,8,0.14)"
          : "rgba(180,145,90,0.08)";
      ctx.beginPath();
      ctx.arc(rx, ry, (i % 3 + 1) * scaleFactor * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (design.bgStyle === "snow-mist") {
    const grad = ctx.createLinearGradient(0, 0, 0, height * 0.65);
    grad.addColorStop(0, "rgba(226,232,240,0.45)");
    grad.addColorStop(1, "rgba(255,255,255,0.1)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else if (design.bgStyle === "sakura-blush") {
    const grad = ctx.createLinearGradient(0, 0, 0, height * 0.65);
    grad.addColorStop(0, "rgba(255,228,230,0.35)");
    grad.addColorStop(1, "rgba(255,255,255,0.08)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // 3. Vector Motif SVG Layer
  if (design.bgStyle !== "fuji-art" && design.bgStyle !== "sheep-art") {
    const svgMarkup = buildMotifSvgMarkup(
      design.motif,
      design.orientation,
      design.yearNumber,
      design.accentColor
    );
    const svgBlob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);
    try {
      const motifImg = await loadImage(svgUrl);
      ctx.drawImage(motifImg, 0, 0, width, height);
    } finally {
      URL.revokeObjectURL(svgUrl);
    }
  }

  // Helper to draw photo box
  const drawPhotoFrame = async (boxX: number, boxY: number, boxW: number, boxH: number) => {
    ctx.save();
    ctx.beginPath();
    if (design.photo.shape === "circle") {
      const r = Math.min(boxW, boxH) / 2;
      ctx.arc(boxX + boxW / 2, boxY + boxH / 2, r, 0, Math.PI * 2);
    } else if (design.photo.shape === "rounded") {
      const r = 14 * scaleFactor;
      ctx.roundRect(boxX, boxY, boxW, boxH, r);
    } else {
      ctx.rect(boxX, boxY, boxW, boxH);
    }
    ctx.clip();

    ctx.fillStyle = "#f5f5f4";
    ctx.fillRect(boxX, boxY, boxW, boxH);

    if (design.photo.dataUrl) {
      const photoImg = await loadImage(design.photo.dataUrl);
      const coverScale = Math.max(boxW / photoImg.width, boxH / photoImg.height);
      const drawW = photoImg.width * coverScale * design.photo.scale;
      const drawH = photoImg.height * coverScale * design.photo.scale;
      const dx = boxX + (boxW - drawW) / 2 + (design.photo.offsetX / 100) * boxW;
      const dy = boxY + (boxH - drawH) / 2 + (design.photo.offsetY / 100) * boxH;
      ctx.drawImage(photoImg, dx, dy, drawW, drawH);
    }
    ctx.restore();

    // Subtle border around photo frame
    ctx.save();
    ctx.strokeStyle = "rgba(214, 211, 209, 0.9)";
    ctx.lineWidth = 2 * scaleFactor;
    ctx.beginPath();
    if (design.photo.shape === "circle") {
      const r = Math.min(boxW, boxH) / 2;
      ctx.arc(boxX + boxW / 2, boxY + boxH / 2, r, 0, Math.PI * 2);
    } else if (design.photo.shape === "rounded") {
      ctx.roundRect(boxX, boxY, boxW, boxH, 14 * scaleFactor);
    } else {
      ctx.rect(boxX, boxY, boxW, boxH);
    }
    ctx.stroke();
    ctx.restore();
  };

  const getPhotoDimensionsPx = () => {
    let w = (isPortrait ? 256 : 230) * scaleFactor;
    let h = (isPortrait ? 176 : 210) * scaleFactor;
    if (design.photo.aspect === "square") {
      w = 200 * scaleFactor;
      h = 200 * scaleFactor;
    } else if (design.photo.aspect === "wide") {
      w = (isPortrait ? 280 : 250) * scaleFactor;
      h = (isPortrait ? 160 : 168) * scaleFactor;
    } else if (design.photo.aspect === "tall") {
      w = (isPortrait ? 180 : 175) * scaleFactor;
      h = (isPortrait ? 220 : 225) * scaleFactor;
    }
    if (design.photo.shape === "circle") {
      const s = Math.min(w, h);
      w = s;
      h = s;
    }
    return { w, h };
  };

  const showPhoto = design.hasPhotoArea || Boolean(design.photo.dataUrl);
  const isVertical = design.writingMode === "vertical" && isPortrait;

  if (isVertical) {
    const pad = 32 * scaleFactor;
    // Headline on right
    const hSize = design.headlineStyle.fontSize * scaleFactor;
    ctx.fillStyle = design.headlineStyle.color;
    ctx.font = `${design.headlineStyle.bold ? 700 : 400} ${hSize}px ${getFontFamilyCss(
      design.headlineStyle.font
    )}`;
    drawVerticalColumnText(ctx, design.headline, width - pad, pad + 12 * scaleFactor, height * 0.58, hSize, 10 * scaleFactor);

    // Body in center-right
    const bSize = design.bodyStyle.fontSize * scaleFactor;
    ctx.fillStyle = design.bodyStyle.color;
    ctx.font = `${design.bodyStyle.bold ? 700 : 400} ${bSize}px ${getFontFamilyCss(
      design.bodyStyle.font
    )}`;
    drawVerticalColumnText(
      ctx,
      design.subMessage,
      width - pad - hSize * 1.8,
      pad + 28 * scaleFactor,
      height * 0.52,
      bSize,
      10 * scaleFactor
    );

    if (showPhoto && design.photo.dataUrl) {
      const { w, h } = getPhotoDimensionsPx();
      await drawPhotoFrame((width - w) / 2 - 20 * scaleFactor, height * 0.45, w * 0.85, h * 0.85);
    }

    // Sender on left
    const sSize = design.senderStyle.fontSize * scaleFactor;
    ctx.fillStyle = design.senderStyle.color;
    ctx.font = `${design.senderStyle.bold ? 700 : 400} ${sSize}px ${getFontFamilyCss(
      design.senderStyle.font
    )}`;
    const senderBlock = [
      design.yearLine,
      design.senderAddress,
      design.senderPhone ? `電話 ${design.senderPhone}` : "",
      design.senderName,
    ]
      .filter(Boolean)
      .join("\n");
    drawVerticalColumnText(ctx, senderBlock, pad + sSize * 4.5, height * 0.34, height * 0.5, sSize, 8 * scaleFactor);
  } else if (isPortrait) {
    const padX = 32 * scaleFactor;
    const contentW = width - padX * 2;
    let curY = 42 * scaleFactor;

    const hSize = design.headlineStyle.fontSize * scaleFactor;
    ctx.fillStyle = design.headlineStyle.color;
    ctx.font = `${design.headlineStyle.bold ? 700 : 400} ${hSize}px ${getFontFamilyCss(
      design.headlineStyle.font
    )}`;
    const hLines = wrapJapaneseLines(ctx, design.headline, contentW);
    curY = drawHorizontalBlock(
      ctx,
      hLines,
      padX,
      contentW,
      curY,
      hSize * 1.28,
      design.headlineStyle.align
    );
    curY += 12 * scaleFactor;

    if (showPhoto) {
      const { w, h } = getPhotoDimensionsPx();
      await drawPhotoFrame((width - w) / 2, curY, w, h);
      curY += h + 16 * scaleFactor;
    }

    const bSize = design.bodyStyle.fontSize * scaleFactor;
    ctx.fillStyle = design.bodyStyle.color;
    ctx.font = `${design.bodyStyle.bold ? 700 : 400} ${bSize}px ${getFontFamilyCss(
      design.bodyStyle.font
    )}`;
    const bLines = wrapJapaneseLines(ctx, design.subMessage, contentW);
    curY = drawHorizontalBlock(
      ctx,
      bLines,
      padX,
      contentW,
      curY,
      bSize * 1.65,
      design.bodyStyle.align
    );

    if (design.yearLine) {
      curY += 8 * scaleFactor;
      const ySize = Math.max(11, design.bodyStyle.fontSize - 1) * scaleFactor;
      ctx.font = `400 ${ySize}px ${getFontFamilyCss(design.bodyStyle.font)}`;
      drawHorizontalBlock(
        ctx,
        [design.yearLine],
        padX,
        contentW,
        curY,
        ySize * 1.4,
        design.bodyStyle.align
      );
    }

    // Sender Box near bottom (above motif)
    const sSize = design.senderStyle.fontSize * scaleFactor;
    const senderLines: string[] = [];
    if (design.senderAddress) senderLines.push(design.senderAddress);
    if (design.senderPhone) senderLines.push(`TEL: ${design.senderPhone}`);
    if (design.senderName) senderLines.push(...design.senderName.split("\n"));

    if (senderLines.length > 0) {
      const boxPadY = 10 * scaleFactor;
      const boxH = senderLines.length * (sSize * 1.5) + boxPadY * 2;
      const boxY = height - 96 * scaleFactor - boxH;
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath();
      ctx.roundRect(padX, boxY, contentW, boxH, 8 * scaleFactor);
      ctx.fill();

      ctx.fillStyle = design.senderStyle.color;
      ctx.font = `${design.senderStyle.bold ? 700 : 400} ${sSize}px ${getFontFamilyCss(
        design.senderStyle.font
      )}`;
      drawHorizontalBlock(
        ctx,
        senderLines,
        padX + 10 * scaleFactor,
        contentW - 20 * scaleFactor,
        boxY + boxPadY,
        sSize * 1.5,
        design.senderStyle.align
      );
    }
  } else {
    // Landscape
    const padX = 32 * scaleFactor;
    const padY = 28 * scaleFactor;
    let textLeft = padX;

    if (showPhoto) {
      const { w, h } = getPhotoDimensionsPx();
      await drawPhotoFrame(padX, (height - h) / 2, w, h);
      textLeft = padX + w + 24 * scaleFactor;
    }

    const contentW = width - textLeft - padX;
    let curY = padY + 8 * scaleFactor;

    const hSize = design.headlineStyle.fontSize * scaleFactor;
    ctx.fillStyle = design.headlineStyle.color;
    ctx.font = `${design.headlineStyle.bold ? 700 : 400} ${hSize}px ${getFontFamilyCss(
      design.headlineStyle.font
    )}`;
    const hLines = wrapJapaneseLines(ctx, design.headline, contentW);
    curY = drawHorizontalBlock(
      ctx,
      hLines,
      textLeft,
      contentW,
      curY,
      hSize * 1.25,
      design.headlineStyle.align
    );
    curY += 10 * scaleFactor;

    const bSize = design.bodyStyle.fontSize * scaleFactor;
    ctx.fillStyle = design.bodyStyle.color;
    ctx.font = `${design.bodyStyle.bold ? 700 : 400} ${bSize}px ${getFontFamilyCss(
      design.bodyStyle.font
    )}`;
    const bLines = wrapJapaneseLines(ctx, design.subMessage, contentW);
    curY = drawHorizontalBlock(
      ctx,
      bLines,
      textLeft,
      contentW,
      curY,
      bSize * 1.6,
      design.bodyStyle.align
    );

    if (design.yearLine) {
      curY += 6 * scaleFactor;
      const ySize = Math.max(11, design.bodyStyle.fontSize - 1) * scaleFactor;
      ctx.font = `400 ${ySize}px ${getFontFamilyCss(design.bodyStyle.font)}`;
      drawHorizontalBlock(
        ctx,
        [design.yearLine],
        textLeft,
        contentW,
        curY,
        ySize * 1.4,
        design.bodyStyle.align
      );
    }

    const sSize = design.senderStyle.fontSize * scaleFactor;
    const senderLines: string[] = [];
    if (design.senderAddress) senderLines.push(design.senderAddress);
    if (design.senderPhone) senderLines.push(`TEL: ${design.senderPhone}`);
    if (design.senderName) senderLines.push(...design.senderName.split("\n"));

    if (senderLines.length > 0) {
      const boxPadY = 8 * scaleFactor;
      const boxH = senderLines.length * (sSize * 1.5) + boxPadY * 2;
      const boxY = height - padY - boxH;
      ctx.fillStyle = "rgba(255,255,255,0.68)";
      ctx.beginPath();
      ctx.roundRect(textLeft, boxY, contentW, boxH, 8 * scaleFactor);
      ctx.fill();

      ctx.fillStyle = design.senderStyle.color;
      ctx.font = `${design.senderStyle.bold ? 700 : 400} ${sSize}px ${getFontFamilyCss(
        design.senderStyle.font
      )}`;
      drawHorizontalBlock(
        ctx,
        senderLines,
        textLeft + 10 * scaleFactor,
        contentW - 20 * scaleFactor,
        boxY + boxPadY,
        sSize * 1.5,
        design.senderStyle.align
      );
    }
  }

  return canvas;
}

export async function renderNengajoToDataUrl(
  design: NengajoDesign,
  format: "png" | "jpeg" = "png"
): Promise<string> {
  const canvas = await renderNengajoToCanvas(design);
  return format === "jpeg"
    ? canvas.toDataURL("image/jpeg", 0.95)
    : canvas.toDataURL("image/png");
}

export async function downloadNengajoImage(
  design: NengajoDesign,
  format: "png" | "jpeg"
): Promise<void> {
  const dataUrl = await renderNengajoToDataUrl(design, format);
  const ext = format === "jpeg" ? "jpg" : "png";
  const safeName = (design.title || "年賀状").replace(/[\\/:*?"<>|]/g, "_");
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `${safeName}_${design.yearNumber}.${ext}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadNengajoPdf(design: NengajoDesign): Promise<void> {
  const dataUrl = await renderNengajoToDataUrl(design, "jpeg");
  const isPortrait = design.orientation === "portrait";
  const pdf = new jsPDF({
    orientation: isPortrait ? "portrait" : "landscape",
    unit: "mm",
    format: [100, 148],
    compress: true,
  });

  const wMm = isPortrait ? 100 : 148;
  const hMm = isPortrait ? 148 : 100;
  pdf.addImage(dataUrl, "JPEG", 0, 0, wMm, hMm, undefined, "FAST");

  const safeName = (design.title || "年賀状").replace(/[\\/:*?"<>|]/g, "_");
  pdf.save(`${safeName}_${design.yearNumber}_はがき.pdf`);
}
