import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const photoPath = path.join(repoRoot, "design/assets/drivetrain-plate-pexels-34756129.jpg");
const compsDir = path.join(repoRoot, "design/comps");
const tmpHtmlDir = "/tmp/chainsight-comp-html";

fs.mkdirSync(compsDir, { recursive: true });
fs.mkdirSync(tmpHtmlDir, { recursive: true });

const photoB64 = fs.readFileSync(photoPath).toString("base64");
const photoUri = `data:image/jpeg;base64,${photoB64}`;

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1920px;
    height: 1160px;
    overflow: hidden;
    background: #0b0d10;
    font-family: 'Space Grotesk', 'Inter', sans-serif;
    color: #F8FAFC;
    -webkit-font-smoothing: antialiased;
  }
  .mono { font-family: 'IBM Plex Mono', 'JetBrains Mono', monospace; }
  .viewport {
    position: relative;
    width: 1920px;
    height: 1080px;
    overflow: hidden;
    background: #0d1014;
  }
  .bg-photo {
    position: absolute;
    inset: 0;
    width: 1920px;
    height: 1080px;
    object-fit: cover;
    object-position: center 42%;
    /* Subtle SPECS outdoor optical waveguide tint */
    filter: brightness(0.76) contrast(1.08) saturate(0.92);
  }
  .optical-vignette {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(ellipse 72% 70% at 50% 48%, rgba(0,0,0,0) 48%, rgba(6,9,13,0.44) 100%);
  }
  /* Additive waveguide simulation layer */
  .ar-layer {
    position: absolute;
    inset: 0;
    width: 1920px;
    height: 1080px;
    mix-blend-mode: screen;
    pointer-events: none;
  }
  /* Subtle safe FOV corner marks (very quiet, only to show optical bounds) */
  .fov-frame {
    position: absolute;
    left: 160px;
    top: 72px;
    width: 1600px;
    height: 936px;
    pointer-events: none;
  }
  /* Optical text glow — additive light, never opaque dark boxes */
  .glow-white {
    text-shadow:
      0 0 14px rgba(248, 250, 252, 0.55),
      0 0 3px rgba(248, 250, 252, 0.85);
  }
  .glow-emerald {
    text-shadow:
      0 0 16px rgba(52, 211, 153, 0.65),
      0 0 4px rgba(52, 211, 153, 0.9);
  }
  .glow-cyan {
    text-shadow:
      0 0 16px rgba(56, 232, 255, 0.65),
      0 0 4px rgba(56, 232, 255, 0.9);
  }
  .glow-amber {
    text-shadow:
      0 0 16px rgba(255, 176, 32, 0.65),
      0 0 4px rgba(255, 176, 32, 0.9);
  }
  /* Subtle local optical legibility halo behind additive typography (soft, zero box edge) */
  .soft-backing {
    position: absolute;
    pointer-events: none;
    background: radial-gradient(ellipse at center, rgba(6, 10, 16, 0.42) 0%, rgba(6, 10, 16, 0) 72%);
  }
  /* Honest bottom comp bar */
  .comp-bar {
    width: 1920px;
    height: 80px;
    background: #0b0d10;
    border-top: 1px solid rgba(248, 250, 252, 0.14);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 40px;
    gap: 24px;
    font-size: 14px;
    letter-spacing: 0.03em;
    color: rgba(248, 250, 252, 0.72);
  }
  .comp-bar .left {
    display: flex;
    align-items: center;
    gap: 18px;
  }
  .comp-badge {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: #FFB020;
    border: 1px solid rgba(255, 176, 32, 0.55);
    padding: 5px 11px;
    border-radius: 3px;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .comp-title {
    font-weight: 600;
    color: #F8FAFC;
    font-size: 15px;
    white-space: nowrap;
  }
  .comp-meta {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 12px;
    color: rgba(248, 250, 252, 0.54);
    white-space: nowrap;
  }
`;

function fovCornerSvg(color = "rgba(248,250,252,0.22)") {
  return `
    <svg class="fov-frame" viewBox="0 0 1600 936" fill="none">
      <path d="M 0 24 L 0 0 L 24 0" stroke="${color}" stroke-width="1.5"/>
      <path d="M 1576 0 L 1600 0 L 1600 24" stroke="${color}" stroke-width="1.5"/>
      <path d="M 0 912 L 0 936 L 24 936" stroke="${color}" stroke-width="1.5"/>
      <path d="M 1576 936 L 1600 936 L 1600 912" stroke="${color}" stroke-width="1.5"/>
    </svg>
  `;
}

function pinchButtonSvg({ x, y, w, h, label, sublabel = "", accent = "#F8FAFC", primary = false, active = false }) {
  const stroke = active ? "#38E8FF" : primary ? accent : "rgba(248,250,252,0.62)";
  const fillOpacity = active ? 0.16 : primary ? 0.11 : 0.03;
  const fillHex = active ? "#38E8FF" : accent;
  const sw = active || primary ? 2.5 : 1.75;
  const tick = 14;
  return `
    <g transform="translate(${x}, ${y})" filter="url(#glow-soft)">
      <!-- Subtle additive inner wash -->
      <rect x="0" y="0" width="${w}" height="${h}" rx="4" fill="${fillHex}" fill-opacity="${fillOpacity}"/>
      <!-- Quiet perimeter hairline -->
      <rect x="0" y="0" width="${w}" height="${h}" rx="4" fill="none" stroke="${stroke}" stroke-opacity="${active || primary ? 0.5 : 0.3}" stroke-width="1.25"/>
      <!-- Precision corner registration ticks -->
      <path d="M 0 ${tick} L 0 0 L ${tick} 0" stroke="${stroke}" stroke-width="${sw}" fill="none"/>
      <path d="M ${w - tick} 0 L ${w} 0 L ${w} ${tick}" stroke="${stroke}" stroke-width="${sw}" fill="none"/>
      <path d="M 0 ${h - tick} L 0 ${h} L ${tick} ${h}" stroke="${stroke}" stroke-width="${sw}" fill="none"/>
      <path d="M ${w - tick} ${h} L ${w} ${h} L ${w} ${h - tick}" stroke="${stroke}" stroke-width="${sw}" fill="none"/>
      ${primary || active ? `<rect x="0" y="14" width="4" height="${h - 28}" fill="${stroke}"/>` : ""}
      <text x="${w / 2}" y="${sublabel ? h / 2 - 4 : h / 2 + 8}" text-anchor="middle"
        font-family="'Space Grotesk', sans-serif" font-size="${primary ? 28 : 23}" font-weight="600"
        fill="#F8FAFC" letter-spacing="-0.01em">${label}</text>
      ${sublabel ? `
        <text x="${w / 2}" y="${h / 2 + 24}" text-anchor="middle"
          font-family="'IBM Plex Mono', monospace" font-size="13" font-weight="500"
          fill="${stroke}" fill-opacity="0.92" letter-spacing="0.08em">${sublabel}</text>
      ` : ""}
    </g>
  `;
}

const SVG_DEFS = `
  <defs>
    <filter id="glow-strong" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="6" result="b1"/>
      <feGaussianBlur stdDeviation="2" result="b2"/>
      <feMerge>
        <feMergeNode in="b1"/>
        <feMergeNode in="b2"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="glow-soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3.5" result="b1"/>
      <feMerge>
        <feMergeNode in="b1"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
`;

function wrapComp({ stateLabel, subtitle, viewportHtml }) {
  return `<!doctype html>
<html>
<head><meta charset="utf-8"><style>${BASE_CSS}</style></head>
<body>
  <div class="viewport">${viewportHtml}</div>
  <div class="comp-bar">
    <div class="left">
      <span class="comp-badge">Design Comp · Not a Lens Studio Preview</span>
      <span class="comp-title">ChainSight — ${stateLabel}</span>
    </div>
    <div class="comp-meta">${subtitle} · Photo: Nguyen Ngoc Tien (Pexels #34756129, Free License)</div>
  </div>
</body>
</html>`;
}

// =========================================================================
// COMP 1: AWAITING SCAN
// =========================================================================
const comp01 = wrapComp({
  stateLabel: "State 1: Awaiting Scan",
  subtitle: "SPECS 37°×32° FOV @ 80 cm · Simulated Additive Overlay",
  viewportHtml: `
    <img class="bg-photo" src="${photoUri}" alt="Bicycle rear drivetrain" />
    <div class="optical-vignette"></div>
    <div class="soft-backing" style="left:1210px;top:380px;width:440px;height:260px;"></div>
    <svg class="ar-layer" viewBox="0 0 1920 1080" fill="none">
      ${SVG_DEFS}
      <!-- Subtle rear hub & derailleur acquisition frame (unobtrusive) -->
      <g filter="url(#glow-soft)" opacity="0.88">
        <!-- Corner reticle around cassette + derailleur zone -->
        <path d="M 600 185 L 600 145 L 640 145" stroke="#F8FAFC" stroke-width="2.5"/>
        <path d="M 1015 145 L 1055 145 L 1055 185" stroke="#F8FAFC" stroke-width="2.5"/>
        <path d="M 600 715 L 600 755 L 640 755" stroke="#F8FAFC" stroke-width="2.5"/>
        <path d="M 1015 755 L 1055 755 L 1055 715" stroke="#F8FAFC" stroke-width="2.5"/>

        <!-- Center rear-axle registration cross -->
        <circle cx="855" cy="282" r="26" stroke="#38E8FF" stroke-width="2" stroke-dasharray="6 6" opacity="0.85"/>
        <line x1="855" y1="246" x2="855" y2="262" stroke="#38E8FF" stroke-width="2"/>
        <line x1="855" y1="302" x2="855" y2="318" stroke="#38E8FF" stroke-width="2"/>
        <line x1="819" y1="282" x2="835" y2="282" stroke="#38E8FF" stroke-width="2"/>
        <line x1="875" y1="282" x2="891" y2="282" stroke="#38E8FF" stroke-width="2"/>

        <text x="612" y="130" font-family="'IBM Plex Mono', monospace" font-size="16" font-weight="500"
          fill="#F8FAFC" fill-opacity="0.85" letter-spacing="0.12em">REAR DRIVETRAIN ZONE</text>
      </g>

      <!-- Single prominent Scan Drivetrain pinch target (+18 cm X right of hub) -->
      ${pinchButtonSvg({
        x: 1255,
        y: 425,
        w: 340,
        h: 132,
        label: "Scan Drivetrain",
        sublabel: 'PINCH OR SAY "SCAN"',
        accent: "#38E8FF",
        primary: true,
      })}

      <!-- Thin leader connecting scan button to rear axle reticle -->
      <path d="M 1255 491 L 1125 491 L 1055 421" stroke="#38E8FF" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="4 5"/>
    </svg>
    ${fovCornerSvg()}
  `,
});

// =========================================================================
// COMP 2: STEP 3 — JOCKEY WHEEL S-CURVE (HERO MOMENT)
// =========================================================================
function step3CommonSvg({ showTip }) {
  return `
    <img class="bg-photo" src="${photoUri}" alt="Bicycle rear drivetrain" />
    <div class="optical-vignette"></div>
    <!-- Very soft local optical halos where text sits over bright outdoor stone (no box edges) -->
    <div class="soft-backing" style="left:580px;top:62px;width:660px;height:130px;"></div>
    <div class="soft-backing" style="left:1265px;top:250px;width:360px;height:470px;"></div>
    ${showTip ? '<div class="soft-backing" style="left:580px;top:790px;width:720px;height:140px;"></div>' : ""}

    <svg class="ar-layer" viewBox="0 0 1920 1080" fill="none">
      ${SVG_DEFS}

      <!-- 1. COMPACT STEP CUE TAG (+10 cm above active part) -->
      <g transform="translate(625, 92)" filter="url(#glow-soft)">
        <rect x="0" y="0" width="5" height="66" rx="2" fill="#34D399"/>
        <text x="22" y="21" font-family="'IBM Plex Mono', monospace" font-size="18" font-weight="600"
          fill="#34D399" letter-spacing="0.1em">3 / 5  ·  JOCKEY WHEEL S-CURVE</text>
        <text x="22" y="59" font-family="'Space Grotesk', sans-serif" font-size="34" font-weight="600"
          fill="#F8FAFC" letter-spacing="-0.015em">Thread S-curve through both pulleys</text>
      </g>
      <!-- Thin leader tick from cue tag down toward upper pulley -->
      <path d="M 627 166 L 627 215 L 800 388" stroke="#34D399" stroke-opacity="0.55" stroke-width="1.75"/>
      <circle cx="800" cy="388" r="4" fill="#34D399"/>

      <!-- 2. PART-LOCKED LUMINOUS S-CURVE (1:1 real-scale over upper & lower pulleys) -->
      <g filter="url(#glow-strong)">
        <!-- Upper guide pulley subtle registration ring -->
        <circle cx="892" cy="548" r="34" stroke="#34D399" stroke-width="2" stroke-dasharray="5 5" opacity="0.72"/>
        <!-- Lower tension pulley subtle registration ring -->
        <circle cx="685" cy="634" r="42" stroke="#34D399" stroke-width="2" stroke-dasharray="5 5" opacity="0.82"/>

        <!-- Outer luminous bloom of S-curve -->
        <path d="M 812 372 C 885 415, 946 472, 932 548 C 918 618, 795 575, 718 588 C 636 602, 622 686, 706 689 L 1165 693"
          stroke="#34D399" stroke-width="14" stroke-linecap="round" opacity="0.34"/>

        <!-- Crisp primary S-curve routing line -->
        <path d="M 812 372 C 885 415, 946 472, 932 548 C 918 618, 795 575, 718 588 C 636 602, 622 686, 706 689 L 1165 693"
          stroke="#34D399" stroke-width="5.5" stroke-linecap="round"/>

        <!-- Bright core filament (high-luminance waveguide center) -->
        <path d="M 812 372 C 885 415, 946 472, 932 548 C 918 618, 795 575, 718 588 C 636 602, 622 686, 706 689 L 1165 693"
          stroke="#F8FAFC" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>

        <!-- Animated directional flow chevrons along the S-curve -->
        <!-- Chevron 1: descending over upper pulley -->
        <path d="M 915 478 L 931 504 L 943 476" stroke="#F8FAFC" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Chevron 2: crossing between pulleys -->
        <path d="M 792 572 L 766 585 L 792 597" stroke="#F8FAFC" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Chevron 3: exiting lower pulley toward chainring -->
        <path d="M 960 678 L 986 691 L 960 704" stroke="#F8FAFC" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 988 678 L 1014 691 L 988 704" stroke="#34D399" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>

        <!-- Minimal pulley callout ticks -->
        <text x="955" y="553" font-family="'IBM Plex Mono', monospace" font-size="15" font-weight="600"
          fill="#34D399" letter-spacing="0.08em">UPPER PULLEY (OVER)</text>
        <text x="530" y="640" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="15" font-weight="600"
          fill="#34D399" letter-spacing="0.08em">LOWER PULLEY (UNDER)</text>
      </g>

      <!-- 3. CONTROL CLUSTER (+18 cm X to the right of hub, clear of chain & cassette) -->
      ${pinchButtonSvg({
        x: 1320,
        y: 285,
        w: 270,
        h: 120,
        label: "Next Step",
        sublabel: 'SAY "NEXT"',
        accent: "#34D399",
        primary: true,
      })}
      ${pinchButtonSvg({
        x: 1320,
        y: 440,
        w: 215,
        h: 96,
        label: "Back",
        sublabel: 'SAY "BACK"',
        accent: "#F8FAFC",
      })}
      ${pinchButtonSvg({
        x: 1320,
        y: 570,
        w: 215,
        h: 90,
        label: "Why?",
        sublabel: showTip ? "TIP OPEN" : 'SAY "WHY"',
        accent: "#38E8FF",
        active: showTip,
      })}

      ${showTip ? `
        <!-- 4. ON-DEMAND TECHNIQUE TIP (1-line note, auto-hides on step change) -->
        <g transform="translate(625, 822)" filter="url(#glow-soft)">
          <rect x="0" y="0" width="4" height="66" rx="2" fill="#38E8FF"/>
          <text x="20" y="20" font-family="'IBM Plex Mono', monospace" font-size="15" font-weight="600"
            fill="#38E8FF" letter-spacing="0.1em">WHY · TECHNIQUE NOTE</text>
          <text x="20" y="54" font-family="'Space Grotesk', sans-serif" font-size="25" font-weight="500"
            fill="#F8FAFC">Pass inside the metal cage tab; routing outside it causes constant grinding.</text>
        </g>
        
      ` : ""}
    </svg>
    ${fovCornerSvg()}
  `;
}

const comp02 = wrapComp({
  stateLabel: "State 2: Active Step (Step 3 — Jockey Wheel S-Curve)",
  subtitle: "1:1 Real-Scale Emerald S-Curve (#34D399) + Right Control Cluster (+18 cm X)",
  viewportHtml: step3CommonSvg({ showTip: false }),
});

const comp03 = wrapComp({
  stateLabel: "State 3: On-Demand Why? Technique Tip",
  subtitle: "Tip Toggled Active (#38E8FF) · Auto-Hides on Step Change",
  viewportHtml: step3CommonSvg({ showTip: true }),
});

// =========================================================================
// COMP 4: OFF-VIEW GAZE CUE (>25° AWAY)
// =========================================================================
const comp04 = wrapComp({
  stateLabel: "State 4: Off-View Gaze Cue (>25° Away)",
  subtitle: "Head Turned Left Toward Pavement/Tools · Amber Return Chevron + Cooldown Chime (4 s)",
  viewportHtml: `
    <!-- Simulate rider looking down-left toward roadside pavement & rim edge; drivetrain is off-frame right -->
    <img class="bg-photo" src="${photoUri}" alt="Roadside pavement and rear rim edge"
      style="transform-origin: 0% 100%; transform: scale(2.45) translate(0%, 2%); filter: brightness(0.72) contrast(1.06) blur(1.5px);" />
    <div class="optical-vignette"></div>
    <div class="soft-backing" style="left:1410px;top:410px;width:420px;height:260px;"></div>

    <svg class="ar-layer" viewBox="0 0 1920 1080" fill="none">
      ${SVG_DEFS}

      <!-- Single Amber directional edge chevron at inner safe margin (12 cm from center) -->
      <g transform="translate(1585, 540)" filter="url(#glow-strong)">
        <!-- Subtle spatial chime wave arcs -->
        <path d="M 110 -46 A 64 64 0 0 1 110 46" stroke="#FFB020" stroke-width="2.5" stroke-linecap="round" opacity="0.55"/>
        <path d="M 128 -64 A 88 88 0 0 1 128 64" stroke="#FFB020" stroke-width="2" stroke-linecap="round" opacity="0.30"/>

        <!-- Primary directional chevron pointing RIGHT back to drivetrain -->
        <path d="M 16 -52 L 68 0 L 16 52" stroke="#FFB020" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="0.35"/>
        <path d="M 16 -52 L 68 0 L 16 52" stroke="#FFB020" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 16 -52 L 68 0 L 16 52" stroke="#F8FAFC" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>

        <!-- Secondary trailing chevron -->
        <path d="M -18 -34 L 16 0 L -18 34" stroke="#FFB020" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/>

        <!-- Minimal return label -->
        <text x="-44" y="-8" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="17" font-weight="600"
          fill="#FFB020" letter-spacing="0.1em">DERAILLEUR · STEP 3</text>
        <text x="-44" y="24" text-anchor="end" font-family="'Space Grotesk', sans-serif" font-size="24" font-weight="600"
          fill="#F8FAFC">Look right to resume</text>
      </g>
    </svg>
    ${fovCornerSvg("rgba(255,176,32,0.28)")}
  `,
});

// =========================================================================
// COMP 5: COMPLETION CONFIRMATION
// =========================================================================
const comp05 = wrapComp({
  stateLabel: "State 5: Repair Complete",
  subtitle: "Part Callouts Cleared for Unobstructed Check · 4 s Auto-Clear + Start Over Target",
  viewportHtml: `
    <img class="bg-photo" src="${photoUri}" alt="Bicycle rear drivetrain unobstructed" />
    <div class="optical-vignette"></div>
    <div class="soft-backing" style="left:580px;top:62px;width:660px;height:140px;"></div>
    <div class="soft-backing" style="left:1280px;top:375px;width:340px;height:210px;"></div>

    <svg class="ar-layer" viewBox="0 0 1920 1080" fill="none">
      ${SVG_DEFS}

      <!-- Clean completion confirmation above hub — zero part callouts cluttering the bike -->
      <g transform="translate(625, 92)" filter="url(#glow-strong)">
        <circle cx="34" cy="34" r="30" stroke="#34D399" stroke-width="3.5" fill="#34D399" fill-opacity="0.14"/>
        <path d="M 20 35 L 30 45 L 49 24" stroke="#F8FAFC" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="84" y="24" font-family="'IBM Plex Mono', monospace" font-size="18" font-weight="600"
          fill="#34D399" letter-spacing="0.12em">5 / 5  ·  COMPLETE</text>
        <text x="84" y="61" font-family="'Space Grotesk', sans-serif" font-size="36" font-weight="600"
          fill="#F8FAFC" letter-spacing="-0.015em">Chain aligned — spin pedals once</text>
      </g>

      <!-- Single Start Over pinch target -->
      ${pinchButtonSvg({
        x: 1320,
        y: 425,
        w: 270,
        h: 112,
        label: "Start Over",
        sublabel: 'SAY "RESET"',
        accent: "#34D399",
        primary: true,
      })}
    </svg>
    ${fovCornerSvg("rgba(52,211,153,0.28)")}
  `,
});

// =========================================================================
// COMP 0: VISUAL SYSTEM & SPEC SHEET
// =========================================================================
const comp00 = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1920px;
    height: 1160px;
    overflow: hidden;
    background: #0c0e12;
    font-family: 'Space Grotesk', 'Inter', sans-serif;
    color: #F8FAFC;
    -webkit-font-smoothing: antialiased;
  }
  .mono { font-family: 'IBM Plex Mono', monospace; }
  .sheet {
    width: 1920px;
    height: 1080px;
    padding: 44px 56px 36px;
    display: flex;
    flex-direction: column;
    gap: 28px;
  }
  .hdr {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    border-bottom: 1px solid rgba(248,250,252,0.14);
    padding-bottom: 20px;
  }
  .hdr h1 { font-size: 38px; font-weight: 600; letter-spacing: -0.02em; }
  .hdr .sub { font-size: 16px; color: rgba(248,250,252,0.65); margin-top: 6px; }
  .hdr .tag { font-family: 'IBM Plex Mono', monospace; font-size: 13px; color: #38E8FF; letter-spacing: 0.1em; }
  .grid {
    display: grid;
    grid-template-columns: 540px 640px 1fr;
    gap: 32px;
    flex: 1;
  }
  .col { display: flex; flex-direction: column; gap: 22px; }
  .sec-title {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 12px;
    letter-spacing: 0.12em;
    color: rgba(248,250,252,0.52);
    text-transform: uppercase;
    margin-bottom: 10px;
  }
  .card {
    border: 1px solid rgba(248,250,252,0.11);
    background: rgba(255,255,255,0.02);
    border-radius: 6px;
    padding: 20px 22px;
  }
  .swatch-row {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
  }
  .swatch {
    border: 1px solid rgba(248,250,252,0.12);
    border-radius: 4px;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .swatch-bar { height: 6px; border-radius: 2px; margin-bottom: 4px; }
  .swatch-name { font-size: 16px; font-weight: 600; }
  .swatch-meta { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: rgba(248,250,252,0.62); }
  .swatch-role { font-size: 13px; color: rgba(248,250,252,0.74); line-height: 1.35; }
  .type-row { display: flex; flex-direction: column; gap: 14px; }
  .type-item { border-left: 2px solid rgba(248,250,252,0.22); padding-left: 14px; }
  .type-meta { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: rgba(248,250,252,0.55); margin-top: 3px; }
  .step-grid { display: grid; grid-template-columns: 1fr; gap: 11px; }
  .step-row {
    display: grid;
    grid-template-columns: 76px 1fr;
    gap: 14px;
    align-items: center;
    padding: 10px 12px;
    border: 1px solid rgba(248,250,252,0.08);
    border-radius: 4px;
  }
  .step-name { font-size: 15px; font-weight: 600; }
  .step-spec { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: rgba(248,250,252,0.58); margin-top: 2px; }
  .rules { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .rule-box { padding: 14px 16px; border-radius: 4px; border: 1px solid rgba(248,250,252,0.1); font-size: 13.5px; line-height: 1.48; }
  .rule-box.do { border-left: 3px solid #34D399; }
  .rule-box.dont { border-left: 3px solid #FFB020; }
  .rule-box h4 { font-family: 'IBM Plex Mono', monospace; font-size: 12px; letter-spacing: 0.1em; margin-bottom: 8px; }
  .rule-box ul { padding-left: 16px; color: rgba(248,250,252,0.82); }
  .rule-box li { margin-bottom: 5px; }
  .comp-bar {
    width: 1920px; height: 80px; background: #090b0e;
    border-top: 1px solid rgba(248, 250, 252, 0.14);
    display: flex; align-items: center; justify-content: space-between; padding: 0 56px;
  }
  .comp-badge {
    font-family: 'IBM Plex Mono', monospace; font-size: 13px; font-weight: 600;
    letter-spacing: 0.08em; color: #FFB020; border: 1px solid rgba(255,176,32,0.55);
    padding: 5px 12px; border-radius: 3px; text-transform: uppercase;
  }
</style>
</head>
<body>
  <div class="sheet">
    <div class="hdr">
      <div>
        <div class="tag">CHAINSIGHT · SNAP SPECS AR VISUAL DIRECTION</div>
        <h1>Optical Mechanic's Sightline — System Specification</h1>
        <div class="sub">Additive-waveguide spatial UI for hands-free roadside bicycle drivetrain repair · 80 cm crouch distance · 37° × 32° FOV</div>
      </div>
      <div class="mono" style="text-align:right;font-size:13px;color:rgba(248,250,252,0.55);">
        REPO: Xclusivkhodes/chainsight-specs<br/>
        MATCHES: Assets/Scripts/Core/RepairWorkflow.ts
      </div>
    </div>

    <div class="grid">
      <!-- COL 1: PALETTE & TYPE -->
      <div class="col">
        <div class="card">
          <div class="sec-title">01 · Additive-Safe Palette (All L ≥ 0.60)</div>
          <div class="swatch-row">
            <div class="swatch">
              <div class="swatch-bar" style="background:#FFB020;box-shadow:0 0 12px #FFB020;"></div>
              <div class="swatch-name">Signal Amber</div>
              <div class="swatch-meta">#FFB020 · L = 0.72</div>
              <div class="swatch-role">Mechanical locks, dropouts & off-view return chevron</div>
            </div>
            <div class="swatch">
              <div class="swatch-bar" style="background:#38E8FF;box-shadow:0 0 12px #38E8FF;"></div>
              <div class="swatch-name">Electric Cyan</div>
              <div class="swatch-meta">#38E8FF · L = 0.77</div>
              <div class="swatch-role">Cage tension, barrel adjustment & active aim focus</div>
            </div>
            <div class="swatch">
              <div class="swatch-bar" style="background:#34D399;box-shadow:0 0 12px #34D399;"></div>
              <div class="swatch-name">Route Emerald</div>
              <div class="swatch-meta">#34D399 · L = 0.68</div>
              <div class="swatch-role">Jockey wheel S-curve path & repair completion</div>
            </div>
            <div class="swatch">
              <div class="swatch-bar" style="background:#F8FAFC;box-shadow:0 0 10px #F8FAFC;"></div>
              <div class="swatch-name">Optical Off-White</div>
              <div class="swatch-meta">#F8FAFC · L = 0.98</div>
              <div class="swatch-role">Primary copy, leader ticks & resting pinch frames</div>
            </div>
          </div>
        </div>

        <div class="card" style="flex:1;">
          <div class="sec-title">02 · Typography @ 80 cm Crouch Distance</div>
          <div class="type-row">
            <div class="type-item" style="border-left-color:#34D399;">
              <div style="font-size:26px;font-weight:600;letter-spacing:-0.015em;">Thread S-curve through both pulleys</div>
              <div class="type-meta">ACTION CUE · Space Grotesk SemiBold · 2.0–2.2 cm cap (~1.5°) · Max 6 words</div>
            </div>
            <div class="type-item" style="border-left-color:#38E8FF;">
              <div style="font-size:22px;font-weight:600;">Next Step · Scan Drivetrain</div>
              <div class="type-meta">PINCH TARGET · Space Grotesk SemiBold · 1.8–2.0 cm cap (~1.35°)</div>
            </div>
            <div class="type-item" style="border-left-color:#FFB020;">
              <div class="mono" style="font-size:17px;font-weight:600;color:#34D399;letter-spacing:0.08em;">3 / 5  ·  JOCKEY WHEEL S-CURVE</div>
              <div class="type-meta">STEP INDEX · IBM Plex Mono Medium · 1.4–1.6 cm cap · Tabular numerals only</div>
            </div>
            <div class="type-item">
              <div style="font-size:16px;font-weight:500;color:rgba(248,250,252,0.88);">Pass inside the metal cage tab; routing outside it causes constant grinding.</div>
              <div class="type-meta">WHY? TIP · Space Grotesk Medium · 1.5 cm cap · Hidden by default, 1 line max</div>
            </div>
          </div>
        </div>
      </div>

      <!-- COL 2: FOV & SPATIAL ENVELOPE -->
      <div class="col">
        <div class="card" style="flex:1;display:flex;flex-direction:column;">
          <div class="sec-title">03 · SPECS 37° × 32° FOV Envelope @ 80 cm</div>
          <svg viewBox="0 0 596 420" style="width:100%;height:auto;margin:6px 0 14px;" fill="none">
            <!-- Outer Usable FOV 55 x 38 cm -->
            <rect x="18" y="18" width="560" height="384" rx="4" stroke="rgba(248,250,252,0.28)" stroke-dasharray="6 6" stroke-width="1.5"/>
            <text x="28" y="38" font-family="'IBM Plex Mono', monospace" font-size="11" fill="rgba(248,250,252,0.55)">USABLE FOV: 55 cm W × 38 cm H (37° × 32° @ 80 cm)</text>

            <!-- Inner Safe Envelope 48 x 36 cm -->
            <rect x="52" y="46" width="492" height="340" rx="3" stroke="#38E8FF" stroke-opacity="0.55" stroke-width="1.5"/>
            <text x="64" y="66" font-family="'IBM Plex Mono', monospace" font-size="11" fill="#38E8FF">SAFE COMFORT ENVELOPE: 48 cm × 36 cm</text>

            <!-- Compact Cue Tag (+10 cm above part) -->
            <rect x="112" y="88" width="244" height="44" rx="2" stroke="#34D399" stroke-opacity="0.7" fill="#34D399" fill-opacity="0.08"/>
            <rect x="112" y="88" width="4" height="44" fill="#34D399"/>
            <text x="126" y="106" font-family="'IBM Plex Mono', monospace" font-size="10" fill="#34D399">3 / 5 · STEP CUE TAG (+10 cm Y)</text>
            <text x="126" y="123" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="600" fill="#F8FAFC">Max 24 cm W × 7 cm H · No card fill</text>

            <!-- Rear Hub origin (0,0) -->
            <circle cx="220" cy="215" r="46" stroke="rgba(248,250,252,0.35)" stroke-width="1.5"/>
            <circle cx="220" cy="215" r="5" fill="#F8FAFC"/>
            <text x="160" y="210" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="10" fill="rgba(248,250,252,0.72)">REAR HUB</text>
            <text x="160" y="224" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="10" fill="rgba(248,250,252,0.48)">(0, 0) · 85 cm H</text>

            <!-- Active S-curve zone -->
            <path d="M 228 242 C 258 258, 266 285, 245 304 C 224 322, 200 328, 232 346 L 315 346"
              stroke="#34D399" stroke-width="3.5" stroke-linecap="round"/>
            <text x="218" y="370" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="10" fill="#34D399">1:1 PART CALLOUT (+3–4 cm Z)</text>

            <!-- Control Cluster (+18 cm X) -->
            <g transform="translate(402, 148)">
              <rect x="0" y="0" width="114" height="58" rx="3" stroke="#34D399" stroke-width="1.75" fill="#34D399" fill-opacity="0.1"/>
              <text x="57" y="28" text-anchor="middle" font-family="'Space Grotesk', sans-serif" font-size="13" font-weight="600" fill="#F8FAFC">Next Step</text>
              <text x="57" y="45" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="9.5" fill="#34D399">9 × 6 cm</text>

              <rect x="0" y="72" width="92" height="46" rx="3" stroke="rgba(248,250,252,0.55)" stroke-width="1.25"/>
              <text x="46" y="95" text-anchor="middle" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="600" fill="#F8FAFC">Back</text>
              <text x="46" y="109" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="9" fill="rgba(248,250,252,0.6)">7 × 5 cm</text>

              <rect x="0" y="132" width="92" height="42" rx="3" stroke="#38E8FF" stroke-opacity="0.7" stroke-width="1.25"/>
              <text x="46" y="153" text-anchor="middle" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="600" fill="#F8FAFC">Why?</text>
              <text x="46" y="166" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="9" fill="#38E8FF">7 × 4.5 cm</text>

              <text x="0" y="196" font-family="'IBM Plex Mono', monospace" font-size="10" fill="rgba(248,250,252,0.58)">+18 cm X CLUSTER</text>
            </g>
          </svg>

          <div class="rules" style="margin-top:auto;">
            <div class="rule-box do">
              <h4 style="color:#34D399;">DO · DESIGNED FOR GREASY HANDS</h4>
              <ul>
                <li>Render pure luminous strokes; never rely on black fills.</li>
                <li>Show 1 active part at 1:1 scale, world-anchored to the hub.</li>
                <li>Pair every oversized pinch target 1:1 with voice aliases.</li>
              </ul>
            </div>
            <div class="rule-box dont">
              <h4 style="color:#FFB020;">AVOID · AI SLOP &amp; HUD CHROME</h4>
              <ul>
                <li>No dark SaaS cards, glassmorphism blur, or floating modals.</li>
                <li>No multi-step checklists, fake telemetry, or radar rings.</li>
                <li>No head-locked panels (only transient &gt;25° return chevron).</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- COL 3: ALL 5 CALLOUT GEOMETRIES -->
      <div class="col">
        <div class="card" style="flex:1;">
          <div class="sec-title">04 · Callout Geometry Across All 5 Steps</div>
          <div class="step-grid">
            <div class="step-row">
              <svg viewBox="0 0 76 58" fill="none">
                <circle cx="38" cy="29" r="18" stroke="#FFB020" stroke-width="2.5"/>
                <path d="M 38 7 A 22 22 0 0 1 60 29" stroke="#F8FAFC" stroke-width="2" stroke-linecap="round"/>
                <path d="M 55 24 L 60 29 L 64 23" stroke="#F8FAFC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <div>
                <div class="step-name" style="color:#FFB020;">1 · Quick-Release Lever</div>
                <div class="step-spec">7 × 7 cm ring + open arc · (-8, 0, +3 cm)</div>
              </div>
            </div>

            <div class="step-row">
              <svg viewBox="0 0 76 58" fill="none">
                <path d="M 16 18 C 34 16, 48 24, 58 40" stroke="#38E8FF" stroke-width="3" stroke-linecap="round"/>
                <path d="M 48 39 L 59 42 L 60 30" stroke="#F8FAFC" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <div>
                <div class="step-name" style="color:#38E8FF;">2 · Derailleur Cage</div>
                <div class="step-spec">11 × 6 cm pull-back arrow · (+4, -10, +3 cm)</div>
              </div>
            </div>

            <div class="step-row">
              <svg viewBox="0 0 76 58" fill="none">
                <circle cx="43" cy="18" r="8" stroke="#34D399" stroke-dasharray="3 3" stroke-width="1.5"/>
                <circle cx="29" cy="40" r="9" stroke="#34D399" stroke-dasharray="3 3" stroke-width="1.5"/>
                <path d="M 30 6 C 50 8, 56 22, 42 28 C 24 32, 16 46, 32 50 L 64 50" stroke="#34D399" stroke-width="3" stroke-linecap="round"/>
              </svg>
              <div>
                <div class="step-name" style="color:#34D399;">3 · Jockey Wheel S-Curve</div>
                <div class="step-spec">6 × 14 cm animated S-path · (+5, -9, +4 cm)</div>
              </div>
            </div>

            <div class="step-row">
              <svg viewBox="0 0 76 58" fill="none">
                <path d="M 14 22 L 14 12 L 26 12" stroke="#FFB020" stroke-width="2.5"/>
                <path d="M 62 22 L 62 12 L 50 12" stroke="#FFB020" stroke-width="2.5"/>
                <path d="M 14 36 L 14 46 L 26 46" stroke="#FFB020" stroke-width="2.5"/>
                <path d="M 62 36 L 62 46 L 50 46" stroke="#FFB020" stroke-width="2.5"/>
                <circle cx="38" cy="29" r="7" stroke="#F8FAFC" stroke-width="2"/>
              </svg>
              <div>
                <div class="step-name" style="color:#FFB020;">4 · Wheel Dropouts &amp; Skewer</div>
                <div class="step-spec">10 × 6 cm twin brackets · (0, +2, +3 cm)</div>
              </div>
            </div>

            <div class="step-row">
              <svg viewBox="0 0 76 58" fill="none">
                <circle cx="38" cy="29" r="16" stroke="#38E8FF" stroke-width="2.5" stroke-dasharray="18 8"/>
                <path d="M 52 21 L 56 29 L 47 30" stroke="#F8FAFC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M 24 37 L 20 29 L 29 28" stroke="#F8FAFC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <div>
                <div class="step-name" style="color:#38E8FF;">5 · Barrel Adjuster</div>
                <div class="step-spec">5 × 5 cm quarter-turn halo · (+9, -4, +3 cm)</div>
              </div>
            </div>

            <div class="step-row" style="border-color:rgba(255,176,32,0.25);">
              <svg viewBox="0 0 76 58" fill="none">
                <path d="M 28 14 L 46 29 L 28 44" stroke="#FFB020" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M 54 18 A 18 18 0 0 1 54 40" stroke="#FFB020" stroke-width="2" opacity="0.65"/>
              </svg>
              <div>
                <div class="step-name" style="color:#F8FAFC;">Off-View Gaze Return (&gt;25°)</div>
                <div class="step-spec">12 cm inner safe edge · Amber chevron + 4 s chime</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="comp-bar">
    <div style="display:flex;align-items:center;gap:18px;">
      <span class="comp-badge">Design Spec Sheet · Not a Lens Studio Preview</span>
      <span style="font-weight:600;color:#F8FAFC;font-size:16px;">ChainSight — Visual Direction &amp; Spatial System</span>
    </div>
    <div class="mono" style="font-size:13px;color:rgba(248,250,252,0.52);">design/visual-direction.md · Ready for Lens Studio 5.25+ on Windows/macOS</div>
  </div>
</body>
</html>`;

const pages = [
  ["00-visual-system-sheet", comp00],
  ["01-awaiting-scan", comp01],
  ["02-step-3-s-curve", comp02],
  ["03-why-tip-expanded", comp03],
  ["04-off-view-gaze-cue", comp04],
  ["05-complete", comp05],
];

for (const [name, html] of pages) {
  const htmlFile = path.join(tmpHtmlDir, `${name}.html`);
  const pngFile = path.join(compsDir, `${name}.png`);
  fs.writeFileSync(htmlFile, html, "utf8");
  execFileSync(
    "google-chrome",
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--hide-scrollbars",
      "--window-size=1920,1160",
      `--screenshot=${pngFile}`,
      `file://${htmlFile}`,
    ],
    { stdio: "pipe" }
  );
  const sz = fs.statSync(pngFile).size;
  console.log(`Rendered ${name}.png (${(sz / 1024).toFixed(0)} KB)`);
}
