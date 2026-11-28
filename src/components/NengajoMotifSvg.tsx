import type { MotifType, Orientation } from "@/src/types/nengajo";

interface MotifProps {
  motif: MotifType;
  orientation: Orientation;
  yearNumber: number;
  accentColor?: string;
}

/**
 * Self-contained inline SVG artwork for each traditional & modern Japanese New Year motif.
 * Uses zero external URLs so it can also be serialized cleanly into high-DPI Canvas exports.
 */
export function buildMotifSvgMarkup(
  motif: MotifType,
  orientation: Orientation,
  yearNumber: number,
  accentColor = "#b91c1c"
): string {
  const W = orientation === "portrait" ? 400 : 592;
  const H = orientation === "portrait" ? 592 : 400;

  const gold = "#c89b3c";
  const goldLight = "#e6c77a";
  const red = accentColor || "#b91c1c";
  const pine = "#1e5631";
  const pineLight = "#3a7d44";

  let inner = "";

  switch (motif) {
    case "fuji-sunrise": {
      const baseY = H;
      const cx = W * 0.5;
      const sunX = orientation === "portrait" ? W * 0.5 : W * 0.62;
      const sunY = H * 0.72;
      const mtW = orientation === "portrait" ? W * 0.85 : W * 0.58;
      const mtH = orientation === "portrait" ? 135 : 115;
      inner = `
        <defs>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.45"/>
            <stop offset="60%" stop-color="#fbbf24" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="fujiGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#64748b" stop-opacity="0.85"/>
          </linearGradient>
        </defs>
        <circle cx="${sunX}" cy="${sunY}" r="${orientation === "portrait" ? 95 : 85}" fill="url(#sunGlow)"/>
        <circle cx="${sunX}" cy="${sunY}" r="30" fill="${red}" opacity="0.88"/>
        <path d="M ${cx - mtW * 0.52} ${baseY} Q ${cx - mtW * 0.2} ${baseY - mtH * 0.35} ${cx - 28} ${baseY - mtH} L ${cx + 28} ${baseY - mtH} Q ${cx + mtW * 0.2} ${baseY - mtH * 0.35} ${cx + mtW * 0.52} ${baseY} Z" fill="url(#fujiGrad)"/>
        <path d="M ${cx - 28} ${baseY - mtH} L ${cx + 28} ${baseY - mtH} L ${cx + 46} ${baseY - mtH + 34} L ${cx + 24} ${baseY - mtH + 24} L ${cx + 8} ${baseY - mtH + 38} L ${cx - 10} ${baseY - mtH + 25} L ${cx - 28} ${baseY - mtH + 37} L ${cx - 46} ${baseY - mtH + 28} Z" fill="#ffffff" opacity="0.96"/>
        <path d="M 18 ${baseY - 26} Q ${W * 0.25} ${baseY - 42} ${W * 0.45} ${baseY - 24} T ${W - 18} ${baseY - 28}" fill="none" stroke="${goldLight}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
        <path d="M 35 ${baseY - 12} Q ${W * 0.3} ${baseY - 22} ${W * 0.6} ${baseY - 10} T ${W - 30} ${baseY - 14}" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.85"/>
      `;
      break;
    }

    case "shochikubai": {
      const r = 18;
      inner = `
        <g opacity="0.92">
          <!-- Top-left Pine (Matsu) -->
          <path d="M 0 0 L 110 0 L 0 95 Z" fill="${goldLight}" opacity="0.22"/>
          <g transform="translate(26, 28)">
            <path d="M 0 38 Q 20 10 50 18" stroke="#5c4033" stroke-width="4" fill="none" stroke-linecap="round"/>
            <g stroke="${pine}" stroke-width="2.2" stroke-linecap="round">
              <line x1="22" y1="20" x2="8" y2="2"/><line x1="22" y1="20" x2="18" y2="-2"/><line x1="22" y1="20" x2="29" y2="-1"/>
              <line x1="22" y1="20" x2="38" y2="4"/><line x1="42" y1="16" x2="36" y2="-4"/><line x1="42" y1="16" x2="48" y2="-2"/>
              <line x1="42" y1="16" x2="58" y2="5"/><line x1="42" y1="16" x2="62" y2="16"/>
            </g>
          </g>
          <!-- Bottom-right Bamboo (Take) & Plum (Ume) -->
          <g transform="translate(${W - 95}, ${H - 115})">
            <line x1="58" y1="115" x2="58" y2="12" stroke="${pineLight}" stroke-width="6" stroke-linecap="round"/>
            <line x1="53" y1="75" x2="63" y2="75" stroke="#14532d" stroke-width="2.5"/>
            <line x1="53" y1="42" x2="63" y2="42" stroke="#14532d" stroke-width="2.5"/>
            <ellipse cx="38" cy="36" rx="14" ry="4.5" transform="rotate(-28 38 36)" fill="${pineLight}"/>
            <ellipse cx="76" cy="24" rx="14" ry="4.5" transform="rotate(24 76 24)" fill="${pineLight}"/>
            <ellipse cx="36" cy="68" rx="13" ry="4" transform="rotate(-22 36 68)" fill="${pine}"/>
          </g>
          <!-- Plum blossom top-right -->
          <g transform="translate(${W - 56}, 46)">
            ${[0, 72, 144, 216, 288]
              .map(
                (a) =>
                  `<circle cx="${Math.cos((a * Math.PI) / 180) * 11}" cy="${
                    Math.sin((a * Math.PI) / 180) * 11
                  }" r="8" fill="${red}" opacity="0.88"/>`
              )
              .join("")}
            <circle cx="0" cy="0" r="4.5" fill="${goldLight}"/>
          </g>
          <g transform="translate(52, ${H - 48})">
            ${[0, 72, 144, 216, 288]
              .map(
                (a) =>
                  `<circle cx="${Math.cos((a * Math.PI) / 180) * 10}" cy="${
                    Math.sin((a * Math.PI) / 180) * 10
                  }" r="7.5" fill="#f43f5e" opacity="0.82"/>`
              )
              .join("")}
            <circle cx="0" cy="0" r="4" fill="${goldLight}"/>
          </g>
          <rect x="${r}" y="${r}" width="${W - r * 2}" height="${H - r * 2}" fill="none" stroke="${gold}" stroke-width="1.5" opacity="0.55"/>
        </g>
      `;
      break;
    }

    case "kadomatsu": {
      const kx = orientation === "portrait" ? W - 92 : W - 96;
      const ky = H - 122;
      const drawKado = (tx: number, ty: number, scale: number) => `
        <g transform="translate(${tx}, ${ty}) scale(${scale})">
          <!-- Bamboo stalks -->
          <rect x="22" y="8" width="14" height="72" rx="3" fill="#4d7c0f"/>
          <ellipse cx="29" cy="9" rx="7" ry="4" fill="#bef264"/>
          <rect x="6" y="22" width="13" height="58" rx="3" fill="#65a30d"/>
          <ellipse cx="12.5" cy="23" rx="6.5" ry="3.5" fill="#d9f99d"/>
          <rect x="39" y="25" width="13" height="55" rx="3" fill="#3f6212"/>
          <ellipse cx="45.5" cy="26" rx="6.5" ry="3.5" fill="#bef264"/>
          <!-- Pine base -->
          <ellipse cx="29" cy="68" rx="28" ry="13" fill="${pine}"/>
          <!-- Straw komo -->
          <rect x="6" y="70" width="46" height="32" rx="4" fill="#d6b47c"/>
          <line x1="6" y1="82" x2="52" y2="82" stroke="${red}" stroke-width="3"/>
          <line x1="6" y1="88" x2="52" y2="88" stroke="${gold}" stroke-width="2"/>
          <!-- Plum accent -->
          <circle cx="14" cy="62" r="5" fill="${red}"/>
          <circle cx="44" cy="64" r="4.5" fill="#ffffff"/>
        </g>
      `;
      inner = `
        ${drawKado(26, ky, 0.92)}
        ${drawKado(kx, ky, 0.92)}
        <rect x="16" y="16" width="${W - 32}" height="${H - 32}" fill="none" stroke="${goldLight}" stroke-width="2" rx="8" opacity="0.65"/>
      `;
      break;
    }

    case "kagamimochi": {
      const cx = W * 0.5;
      const cy = H - 102;
      inner = `
        <g transform="translate(${cx - 55}, ${cy})">
          <!-- Sanpo wooden stand -->
          <polygon points="18,62 92,62 84,88 26,88" fill="#d6b47c"/>
          <rect x="10" y="54" width="90" height="10" rx="2" fill="#e5c794"/>
          <!-- Red paper sheet -->
          <polygon points="8,54 102,54 108,60 2,60" fill="${red}" opacity="0.9"/>
          <!-- Bottom mochi -->
          <ellipse cx="55" cy="43" rx="36" ry="15" fill="#ffffff" stroke="#e7e5e4" stroke-width="1.5"/>
          <!-- Top mochi -->
          <ellipse cx="55" cy="24" rx="24" ry="11.5" fill="#ffffff" stroke="#e7e5e4" stroke-width="1.5"/>
          <!-- Daidai orange -->
          <circle cx="55" cy="9" r="9" fill="#ea580c"/>
          <ellipse cx="62" cy="2" rx="6" ry="2.5" transform="rotate(-20 62 2)" fill="#16a34a"/>
        </g>
        <!-- Decorative red/gold corner dots -->
        <circle cx="38" cy="38" r="7" fill="${red}" opacity="0.25"/>
        <circle cx="${W - 38}" cy="38" r="7" fill="${gold}" opacity="0.35"/>
        <circle cx="38" cy="${H - 38}" r="7" fill="${gold}" opacity="0.35"/>
        <circle cx="${W - 38}" cy="${H - 38}" r="7" fill="${red}" opacity="0.25"/>
      `;
      break;
    }

    case "ume": {
      const drawPlum = (x: number, y: number, r: number, color: string) => `
        <g transform="translate(${x}, ${y})">
          ${[0, 72, 144, 216, 288]
            .map(
              (a) =>
                `<circle cx="${Math.cos((a * Math.PI) / 180) * r * 0.72}" cy="${
                  Math.sin((a * Math.PI) / 180) * r * 0.72
                }" r="${r * 0.56}" fill="${color}" opacity="0.9"/>`
            )
            .join("")}
          <circle cx="0" cy="0" r="${r * 0.28}" fill="${goldLight}"/>
        </g>
      `;
      inner = `
        <path d="M ${W} 45 Q ${W - 70} 55 ${W - 115} 95" stroke="#5c4033" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <path d="M ${W - 60} 58 Q ${W - 75} 28 ${W - 95} 18" stroke="#5c4033" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        ${drawPlum(W - 42, 46, 17, red)}
        ${drawPlum(W - 88, 28, 12, "#fb7185")}
        ${drawPlum(W - 108, 86, 14, red)}
        <path d="M 0 ${H - 45} Q 75 ${H - 55} 120 ${H - 92}" stroke="#5c4033" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        ${drawPlum(42, H - 48, 17, red)}
        ${drawPlum(96, H - 72, 13, "#fda4af")}
        ${drawPlum(122, H - 92, 10, red)}
      `;
      break;
    }

    case "tsuru": {
      const cx = W * 0.5;
      const cy = H - 96;
      inner = `
        <circle cx="${cx}" cy="${cy + 10}" r="56" fill="${red}" opacity="0.12"/>
        <circle cx="${cx}" cy="${cy + 10}" r="42" fill="none" stroke="${gold}" stroke-width="1.8" opacity="0.7"/>
        <!-- Origami / flying crane silhouette -->
        <g transform="translate(${cx - 48}, ${cy - 32})">
          <path d="M 10 48 Q 38 30 56 42 Q 72 20 88 10 Q 74 28 66 48 Q 76 62 92 70 Q 62 60 44 56 Q 28 68 8 62 Z" fill="#ffffff" stroke="${red}" stroke-width="2"/>
          <path d="M 46 42 Q 36 16 14 6 Q 32 22 38 44" fill="${red}" opacity="0.88"/>
          <circle cx="84" cy="12" r="3" fill="${red}"/>
        </g>
        <rect x="20" y="20" width="${W - 40}" height="${H - 40}" fill="none" stroke="${red}" stroke-width="1.2" opacity="0.35"/>
      `;
      break;
    }

    case "sensu": {
      const cx = W * 0.5;
      const cy = H - 36;
      inner = `
        <g transform="translate(${cx}, ${cy})">
          <path d="M -86 -54 A 100 100 0 0 1 86 -54 L 22 -8 A 26 26 0 0 0 -22 -8 Z" fill="${goldLight}" opacity="0.45" stroke="${gold}" stroke-width="2"/>
          <path d="M -68 -42 A 80 80 0 0 1 68 -42" fill="none" stroke="${red}" stroke-width="3" opacity="0.75"/>
          <line x1="0" y1="0" x2="-60" y2="-45" stroke="#78350f" stroke-width="1.5" opacity="0.5"/>
          <line x1="0" y1="0" x2="-30" y2="-65" stroke="#78350f" stroke-width="1.5" opacity="0.5"/>
          <line x1="0" y1="0" x2="0" y2="-74" stroke="#78350f" stroke-width="1.5" opacity="0.5"/>
          <line x1="0" y1="0" x2="30" y2="-65" stroke="#78350f" stroke-width="1.5" opacity="0.5"/>
          <line x1="0" y1="0" x2="60" y2="-45" stroke="#78350f" stroke-width="1.5" opacity="0.5"/>
          <circle cx="0" cy="-4" r="4" fill="${red}"/>
        </g>
        <circle cx="44" cy="44" r="14" fill="${goldLight}" opacity="0.35"/>
        <circle cx="${W - 44}" cy="44" r="10" fill="${red}" opacity="0.2"/>
      `;
      break;
    }

    case "mizuhiki": {
      const cx = W * 0.5;
      inner = `
        <!-- Top elegant gold & crimson mizuhiki ribbon -->
        <line x1="24" y1="34" x2="${W - 24}" y2="34" stroke="${red}" stroke-width="2.5" opacity="0.85"/>
        <line x1="24" y1="39" x2="${W - 24}" y2="39" stroke="${gold}" stroke-width="2" opacity="0.85"/>
        <g transform="translate(${cx}, 36)">
          <circle cx="-12" cy="0" r="12" fill="none" stroke="${red}" stroke-width="2.5"/>
          <circle cx="12" cy="0" r="12" fill="none" stroke="${gold}" stroke-width="2.5"/>
          <circle cx="0" cy="0" r="9" fill="#ffffff" stroke="${red}" stroke-width="2.5"/>
        </g>
        <!-- Bottom matching line -->
        <line x1="24" y1="${H - 34}" x2="${W - 24}" y2="${H - 34}" stroke="${gold}" stroke-width="1.8" opacity="0.7"/>
        <line x1="24" y1="${H - 30}" x2="${W - 24}" y2="${H - 30}" stroke="${red}" stroke-width="1.8" opacity="0.7"/>
      `;
      break;
    }

    case "zodiac-sheep": {
      const cx = W * 0.5;
      const cy = H - 82;
      const zodiacBadge = yearNumber === 2027 ? "未" : "福";
      inner = `
        <g transform="translate(${cx}, ${cy})">
          <!-- Soft floral halo -->
          <circle cx="0" cy="0" r="56" fill="#fef3c7" opacity="0.75"/>
          <!-- Fluffy sheep body -->
          <circle cx="-22" cy="8" r="18" fill="#ffffff" stroke="#d6d3d1" stroke-width="1.5"/>
          <circle cx="22" cy="8" r="18" fill="#ffffff" stroke="#d6d3d1" stroke-width="1.5"/>
          <circle cx="0" cy="14" r="22" fill="#ffffff" stroke="#d6d3d1" stroke-width="1.5"/>
          <circle cx="-14" cy="-8" r="16" fill="#ffffff" stroke="#d6d3d1" stroke-width="1.5"/>
          <circle cx="14" cy="-8" r="16" fill="#ffffff" stroke="#d6d3d1" stroke-width="1.5"/>
          <circle cx="0" cy="-14" r="15" fill="#ffffff"/>
          <!-- Ears -->
          <ellipse cx="-24" cy="-4" rx="8" ry="5" transform="rotate(-20 -24 -4)" fill="#fed7aa" stroke="#d6d3d1" stroke-width="1.2"/>
          <ellipse cx="24" cy="-4" rx="8" ry="5" transform="rotate(20 24 -4)" fill="#fed7aa" stroke="#d6d3d1" stroke-width="1.2"/>
          <!-- Face -->
          <ellipse cx="0" cy="0" rx="16" ry="14" fill="#ffedd5"/>
          <!-- Fluffy crown -->
          <circle cx="-6" cy="-12" r="7" fill="#ffffff"/>
          <circle cx="6" cy="-12" r="7" fill="#ffffff"/>
          <circle cx="0" cy="-14" r="7" fill="#ffffff"/>
          <!-- Eyes & smile -->
          <circle cx="-6" cy="-2" r="2.2" fill="#292524"/>
          <circle cx="6" cy="-2" r="2.2" fill="#292524"/>
          <circle cx="-10" cy="3" r="3" fill="#fda4af" opacity="0.65"/>
          <circle cx="10" cy="3" r="3" fill="#fda4af" opacity="0.65"/>
          <path d="M -3 3 Q 0 6 3 3" fill="none" stroke="#78350f" stroke-width="1.6" stroke-linecap="round"/>
          <!-- Red scarf -->
          <path d="M -14 14 Q 0 21 14 14 L 16 24 Q 0 29 -16 24 Z" fill="${red}"/>
          <rect x="4" y="18" width="9" height="16" rx="2" fill="${red}"/>
          <!-- Tiny stamp -->
          <rect x="44" y="16" width="22" height="22" rx="4" fill="${red}" opacity="0.88"/>
          <text x="55" y="32" text-anchor="middle" font-size="13" font-weight="bold" fill="#ffffff" font-family="serif">${zodiacBadge}</text>
        </g>
      `;
      break;
    }

    case "snow-camellia": {
      inner = `
        <!-- Snow hills at bottom -->
        <path d="M 0 ${H - 60} Q ${W * 0.3} ${H - 88} ${W * 0.65} ${H - 58} T ${W} ${H - 70} L ${W} ${H} L 0 ${H} Z" fill="#e2e8f0" opacity="0.7"/>
        <path d="M 0 ${H - 36} Q ${W * 0.4} ${H - 54} ${W} ${H - 30} L ${W} ${H} L 0 ${H} Z" fill="#ffffff" opacity="0.9"/>
        <!-- Camellia flower bottom right -->
        <g transform="translate(${W - 76}, ${H - 52})">
          <ellipse cx="-24" cy="6" rx="16" ry="8" transform="rotate(-25 -24 6)" fill="${pine}"/>
          <ellipse cx="24" cy="4" rx="16" ry="8" transform="rotate(20 24 4)" fill="${pine}"/>
          <circle cx="-10" cy="-6" r="14" fill="${red}"/>
          <circle cx="10" cy="-6" r="14" fill="#dc2626"/>
          <circle cx="0" cy="-14" r="13" fill="#ef4444"/>
          <circle cx="0" cy="4" r="13" fill="#b91c1c"/>
          <circle cx="0" cy="-4" r="6" fill="#facc15"/>
        </g>
        <!-- Snowflakes -->
        ${[
          [42, 46, 4],
          [W - 44, 58, 5],
          [75, 110, 3],
          [W - 72, 128, 3.5],
          [48, H - 110, 4],
        ]
          .map(([sx, sy, sr]) => `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="#94a3b8" opacity="0.4"/>`)
          .join("")}
      `;
      break;
    }

    case "washi-seal": {
      inner = `
        <rect x="22" y="22" width="${W - 44}" height="${H - 44}" fill="none" stroke="#d6d3d1" stroke-width="1.2"/>
        <!-- Hanko red seal -->
        <g transform="translate(${W - 68}, ${H - 68})">
          <rect x="0" y="0" width="34" height="34" rx="4" fill="${red}" opacity="0.9"/>
          <text x="17" y="24" text-anchor="middle" font-size="20" font-weight="bold" fill="#ffffff" font-family="serif">寿</text>
        </g>
      `;
      break;
    }

    case "modern-sun": {
      const cx = W * 0.5;
      const cy = orientation === "portrait" ? 132 : 104;
      inner = `
        <circle cx="${cx}" cy="${cy}" r="54" fill="${red}" opacity="0.9"/>
        <circle cx="${cx}" cy="${cy}" r="66" fill="none" stroke="${gold}" stroke-width="2" opacity="0.85"/>
        <line x1="28" y1="${H - 28}" x2="${W - 28}" y2="${H - 28}" stroke="${gold}" stroke-width="3" opacity="0.8"/>
      `;
      break;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${inner}</svg>`;
}

export function NengajoMotifSvg({ motif, orientation, yearNumber, accentColor }: MotifProps) {
  const markup = buildMotifSvgMarkup(motif, orientation, yearNumber, accentColor);
  return (
    <div
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
