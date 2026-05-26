/* eslint-disable no-console */
// Generate a LEAPS model overview infographic as a PNG.
// Usage:
//   node scripts/generate-leaps-overview.js --out "public/leaps-overview.png" --size 1920

const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

function parseArgs(argv) {
  const args = { out: 'public/leaps-overview.png', size: 1920 };
  for (let i = 2; i < argv.length; i += 1) {
    const key = argv[i];
    const val = argv[i + 1];
    if (key === '--out' && val) {
      args.out = val;
      i += 1;
    } else if (key === '--size' && val) {
      args.size = Number(val);
      i += 1;
    }
  }
  if (!Number.isFinite(args.size) || args.size < 640) {
    throw new Error('Invalid --size; must be a number >= 640');
  }
  return args;
}

function esc(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function ringSegmentPath(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const a0 = toRad(startDeg);
  const a1 = toRad(endDeg);

  const x0o = cx + rOuter * Math.cos(a0);
  const y0o = cy + rOuter * Math.sin(a0);
  const x1o = cx + rOuter * Math.cos(a1);
  const y1o = cy + rOuter * Math.sin(a1);

  const x1i = cx + rInner * Math.cos(a1);
  const y1i = cy + rInner * Math.sin(a1);
  const x0i = cx + rInner * Math.cos(a0);
  const y0i = cy + rInner * Math.sin(a0);

  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${x0o.toFixed(3)} ${y0o.toFixed(3)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${x1o.toFixed(3)} ${y1o.toFixed(3)}`,
    `L ${x1i.toFixed(3)} ${y1i.toFixed(3)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${x0i.toFixed(3)} ${y0i.toFixed(3)}`,
    'Z',
  ].join(' ');
}

function iconGraduate(x, y, size, color) {
  const s = size;
  return `
    <polygon points="${x + 0.5 * s},${y + 0.12 * s} ${x + 0.12 * s},${y + 0.32 * s} ${x + 0.5 * s},${y + 0.52 * s} ${x + 0.88 * s},${y + 0.32 * s}" fill="${color}" opacity="0.95"/>
    <rect x="${x + 0.34 * s}" y="${y + 0.52 * s}" width="${0.32 * s}" height="${0.10 * s}" rx="${0.05 * s}" fill="${color}" opacity="0.95"/>
    <path d="M ${x + 0.88 * s} ${y + 0.32 * s} L ${x + 0.88 * s} ${y + 0.62 * s}" stroke="${color}" stroke-width="${0.06 * s}" stroke-linecap="round"/>
    <circle cx="${x + 0.88 * s}" cy="${y + 0.68 * s}" r="${0.05 * s}" fill="${color}"/>
  `;
}

function iconTeacher(x, y, size, color) {
  const s = size;
  return `
    <rect x="${x + 0.12 * s}" y="${y + 0.16 * s}" width="${0.76 * s}" height="${0.56 * s}" rx="${0.08 * s}" fill="none" stroke="${color}" stroke-width="${0.08 * s}"/>
    <line x1="${x + 0.26 * s}" y1="${y + 0.36 * s}" x2="${x + 0.72 * s}" y2="${y + 0.36 * s}" stroke="${color}" stroke-width="${0.08 * s}" stroke-linecap="round"/>
    <line x1="${x + 0.26 * s}" y1="${y + 0.52 * s}" x2="${x + 0.62 * s}" y2="${y + 0.52 * s}" stroke="${color}" stroke-width="${0.08 * s}" stroke-linecap="round"/>
    <circle cx="${x + 0.78 * s}" cy="${y + 0.54 * s}" r="${0.06 * s}" fill="${color}"/>
  `;
}

function iconRocket(x, y, size, color) {
  const s = size;
  return `
    <path d="M ${x + 0.52 * s} ${y + 0.12 * s}
             C ${x + 0.70 * s} ${y + 0.26 * s}, ${x + 0.78 * s} ${y + 0.46 * s}, ${x + 0.72 * s} ${y + 0.64 * s}
             L ${x + 0.52 * s} ${y + 0.78 * s}
             L ${x + 0.32 * s} ${y + 0.64 * s}
             C ${x + 0.26 * s} ${y + 0.46 * s}, ${x + 0.34 * s} ${y + 0.26 * s}, ${x + 0.52 * s} ${y + 0.12 * s} Z" fill="none" stroke="${color}" stroke-width="${0.08 * s}" stroke-linejoin="round"/>
    <circle cx="${x + 0.52 * s}" cy="${y + 0.44 * s}" r="${0.10 * s}" fill="none" stroke="${color}" stroke-width="${0.08 * s}"/>
    <path d="M ${x + 0.52 * s} ${y + 0.78 * s} L ${x + 0.52 * s} ${y + 0.92 * s}" stroke="${color}" stroke-width="${0.08 * s}" stroke-linecap="round"/>
    <path d="M ${x + 0.44 * s} ${y + 0.90 * s} Q ${x + 0.52 * s} ${y + 0.98 * s} ${x + 0.60 * s} ${y + 0.90 * s}" fill="none" stroke="${color}" stroke-width="${0.06 * s}" stroke-linecap="round"/>
  `;
}

function buildSvg(size) {
  const W = size;
  const H = Math.round(size * 0.75);
  const pad = Math.round(W * 0.06);

  const cx = Math.round(W * 0.36);
  const cy = Math.round(H * 0.52);
  const rOuter = Math.round(Math.min(W, H) * 0.26);
  const ringWidth = Math.round(rOuter * 0.32);
  const rInner = rOuter - ringWidth;

  const colors = ['#2563EB', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];
  const letters = ['L', 'E', 'A', 'P', 'S'];
  const labels = ['筑牢基础', '探索方向', '能力突破', '成果冲刺', '生态反哺'];

  // Arrange clockwise starting from top.
  const start0 = -90;
  const segSpan = 360 / 5;
  const gap = 2.5;

  const titleSize = Math.round(W * 0.042);
  const subtitleSize = Math.round(W * 0.020);
  const letterSize = Math.round(W * 0.040);
  const labelSize = Math.round(W * 0.017);
  const centerTitleSize = Math.round(W * 0.026);
  const centerSubSize = Math.round(W * 0.017);

  const rightX = Math.round(W * 0.66);
  const rightW = W - rightX - pad;

  const iconSize = Math.round(W * 0.040);
  const lineH = Math.round(W * 0.030);

  let segSvg = '';
  for (let i = 0; i < 5; i += 1) {
    const start = start0 + i * segSpan + gap / 2;
    const end = start0 + (i + 1) * segSpan - gap / 2;
    const d = ringSegmentPath(cx, cy, rOuter, rInner, start, end);

    // Text position (mid-angle).
    const mid = ((start + end) / 2) * (Math.PI / 180);
    const rt = rInner + ringWidth * 0.56;
    const tx = cx + rt * Math.cos(mid);
    const ty = cy + rt * Math.sin(mid);

    segSvg += `
      <path d="${d}" fill="${colors[i]}" opacity="0.92"/>
      <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" dominant-baseline="central"
            font-family="Segoe UI, PingFang SC, Microsoft YaHei, Noto Sans SC, Arial" font-weight="800"
            font-size="${letterSize}" fill="#ffffff">${esc(letters[i])}</text>
    `;
  }

  // Center arrows L→E→A→P→S
  const arrowY = cy + Math.round(rInner * 0.03);
  const arrowText = 'L → E → A → P → S';

  // Right-side “三重成长”
  const triTitleY = Math.round(H * 0.58);
  const triStartY = triTitleY + Math.round(W * 0.050);

  const iconColor = '#0F172A';
  const itemGap = Math.round(W * 0.016);
  const item1Y = triStartY;
  const item2Y = triStartY + lineH + itemGap;
  const item3Y = triStartY + (lineH + itemGap) * 2;

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F8FAFC"/>
        <stop offset="100%" stop-color="#EEF2FF"/>
      </linearGradient>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#0B1220" flood-opacity="0.18"/>
      </filter>
    </defs>

    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#bg)"/>

    <!-- Title -->
    <text x="${pad}" y="${pad + Math.round(titleSize * 0.9)}" font-family="Segoe UI, PingFang SC, Microsoft YaHei, Noto Sans SC, Arial"
          font-size="${titleSize}" font-weight="900" fill="#0F172A">LEAPS模型总览</text>

    <!-- Subtitle (core idea) -->
    <text x="${pad}" y="${pad + Math.round(titleSize * 0.9) + Math.round(subtitleSize * 2.1)}"
          font-family="Segoe UI, PingFang SC, Microsoft YaHei, Noto Sans SC, Arial"
          font-size="${subtitleSize}" font-weight="600" fill="#334155">核心理念：筑牢基础 → 探索方向 → 能力突破 → 成果冲刺 → 生态反哺</text>

    <!-- Ring card -->
    <g filter="url(#shadow)">
      <rect x="${pad}" y="${Math.round(H * 0.20)}" width="${Math.round(W * 0.58)}" height="${Math.round(H * 0.70)}" rx="24" fill="#ffffff" opacity="0.92"/>
    </g>

    <!-- Ring segments -->
    <g>
      ${segSvg}
      <circle cx="${cx}" cy="${cy}" r="${rInner - 10}" fill="#ffffff" opacity="0.95"/>
      <text x="${cx}" y="${cy - Math.round(centerTitleSize * 0.2)}" text-anchor="middle"
            font-family="Segoe UI, PingFang SC, Microsoft YaHei, Noto Sans SC, Arial" font-size="${centerTitleSize}" font-weight="900" fill="#0F172A">五阶段递进</text>
      <text x="${cx}" y="${arrowY}" text-anchor="middle"
            font-family="Segoe UI, PingFang SC, Microsoft YaHei, Noto Sans SC, Arial" font-size="${centerSubSize}" font-weight="700" fill="#475569">${esc(arrowText)}</text>
    </g>

    <!-- Stage labels legend -->
    <g>
      ${labels
        .map((t, i) => {
          const lx = pad + Math.round(W * 0.03);
          const ly = Math.round(H * 0.80) + i * Math.round(W * 0.030);
          const sw = Math.round(W * 0.016);
          return `
            <rect x="${lx}" y="${ly - Math.round(sw * 0.75)}" width="${sw}" height="${sw}" rx="6" fill="${colors[i]}" opacity="0.92"/>
            <text x="${lx + sw + Math.round(W * 0.010)}" y="${ly}" dominant-baseline="central"
                  font-family="Segoe UI, PingFang SC, Microsoft YaHei, Noto Sans SC, Arial" font-size="${labelSize}" font-weight="700" fill="#0F172A">${esc(letters[i])}：${esc(t)}</text>
          `;
        })
        .join('')}
    </g>

    <!-- Right card (Three growth) -->
    <g filter="url(#shadow)">
      <rect x="${rightX}" y="${Math.round(H * 0.20)}" width="${rightW}" height="${Math.round(H * 0.70)}" rx="24" fill="#ffffff" opacity="0.92"/>
    </g>

    <g>
      <text x="${rightX + Math.round(W * 0.03)}" y="${Math.round(H * 0.30)}"
            font-family="Segoe UI, PingFang SC, Microsoft YaHei, Noto Sans SC, Arial" font-size="${Math.round(W * 0.030)}" font-weight="900" fill="#0F172A">三重成长</text>

      <!-- Item 1: Students -->
      <g>
        ${iconGraduate(rightX + Math.round(W * 0.03), item1Y, iconSize, iconColor)}
        <text x="${rightX + Math.round(W * 0.03) + iconSize + Math.round(W * 0.016)}" y="${item1Y + Math.round(iconSize * 0.42)}" dominant-baseline="central"
              font-family="Segoe UI, PingFang SC, Microsoft YaHei, Noto Sans SC, Arial" font-size="${Math.round(W * 0.022)}" font-weight="800" fill="#0F172A">学生成长</text>
      </g>

      <!-- Item 2: Teachers -->
      <g>
        ${iconTeacher(rightX + Math.round(W * 0.03), item2Y, iconSize, iconColor)}
        <text x="${rightX + Math.round(W * 0.03) + iconSize + Math.round(W * 0.016)}" y="${item2Y + Math.round(iconSize * 0.42)}" dominant-baseline="central"
              font-family="Segoe UI, PingFang SC, Microsoft YaHei, Noto Sans SC, Arial" font-size="${Math.round(W * 0.022)}" font-weight="800" fill="#0F172A">教师发展</text>
      </g>

      <!-- Item 3: Incubation -->
      <g>
        ${iconRocket(rightX + Math.round(W * 0.03), item3Y, iconSize, iconColor)}
        <text x="${rightX + Math.round(W * 0.03) + iconSize + Math.round(W * 0.016)}" y="${item3Y + Math.round(iconSize * 0.42)}" dominant-baseline="central"
              font-family="Segoe UI, PingFang SC, Microsoft YaHei, Noto Sans SC, Arial" font-size="${Math.round(W * 0.022)}" font-weight="800" fill="#0F172A">项目孵化</text>
      </g>

      <text x="${rightX + Math.round(W * 0.03)}" y="${Math.round(H * 0.78)}"
            font-family="Segoe UI, PingFang SC, Microsoft YaHei, Noto Sans SC, Arial" font-size="${Math.round(W * 0.017)}" font-weight="600" fill="#475569">（用三个图标表示：学生 / 教师 / 孵化）</text>
    </g>
  </svg>`;

  return { svg, width: W, height: H };
}

async function main() {
  const { out, size } = parseArgs(process.argv);
  const { svg, width, height } = buildSvg(size);

  const outPath = path.isAbsolute(out) ? out : path.join(process.cwd(), out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  await sharp(Buffer.from(svg))
    .png({ compressionLevel: 9, quality: 100 })
    .resize({ width, height, fit: 'contain' })
    .toFile(outPath);

  console.log(`Generated: ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
