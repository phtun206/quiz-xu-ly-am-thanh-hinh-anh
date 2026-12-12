// Bộ vẽ hình minh họa chuẩn theo tài liệu PDF "Xử lý âm thanh và hình ảnh - Chương 3"
// Bao gồm toàn bộ 25 câu có hình vẽ, ma trận, lược đồ xám, đặc tuyến, mặt nạ lọc và sơ đồ khối.

(function () {
  function gridBox(rows, cellW = 36, cellH = 36, dashedLines = []) {
    const numRows = rows.length;
    const numCols = rows[0].length;
    const pad = 12;
    const w = numCols * cellW + pad * 2;
    const h = numRows * cellH + pad * 2;

    let linesSvg = dashedLines
      .map(([r1, c1, r2, c2]) => {
        const x1 = pad + c1 * cellW + cellW / 2;
        const y1 = pad + r1 * cellH + cellH / 2;
        const x2 = pad + c2 * cellW + cellW / 2;
        const y2 = pad + r2 * cellH + cellH / 2;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#4338ca" stroke-width="2.2" stroke-dasharray="4 3" />`;
      })
      .join('');

    let cellsSvg = '';
    for (let r = 0; r < numRows; r++) {
      for (let c = 0; c < numCols; c++) {
        const val = rows[r][c];
        const x = pad + c * cellW + cellW / 2;
        const y = pad + r * cellH + cellH / 2 + 6;
        const isLetter = val === 'x' || val === 'y';
        const fill = isLetter ? '#dc2626' : '#0f172a';
        const weight = isLetter ? '800' : '600';
        cellsSvg += `<circle cx="${x}" cy="${y - 6}" r="11" fill="#f8fafc" opacity="${dashedLines.length ? '0.88' : '0'}"/>`;
        cellsSvg += `<text x="${x}" y="${y}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="18" font-weight="${weight}" fill="${fill}">${val}</text>`;
      }
    }

    return `<svg class="diag-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
      <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="8" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5"/>
      ${linesSvg}
      ${cellsSvg}
    </svg>`;
  }

  function maskTable(rows, highlightCenter = false) {
    const size = 40;
    const n = rows.length;
    const w = n * size + 4;
    const h = n * size + 4;
    let svg = `<svg class="diag-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">`;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const x = 2 + c * size;
        const y = 2 + r * size;
        const isCenter = highlightCenter && r === Math.floor(n / 2) && c === Math.floor(n / 2);
        svg += `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${isCenter ? '#eef2ff' : '#ffffff'}" stroke="#1e293b" stroke-width="2"/>`;
        svg += `<text x="${x + size / 2}" y="${y + size / 2 + 6}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="700" fill="${isCenter ? '#4338ca' : '#0f172a'}">${rows[r][c]}</text>`;
      }
    }
    svg += '</svg>';
    return svg;
  }

  function histogramSvg(type) {
    const w = 230;
    const h = 178;
    const px = 22;
    const py = 14;
    const pw = 192;
    const ph = 128;

    const bars = [];
    const count = 48;
    const bw = pw / count;

    // Deterministic pseudo-random helper so histograms look clean & authentic
    function seeded(i) {
      const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      return s - Math.floor(s);
    }

    for (let i = 0; i < count; i++) {
      let normH = 0;
      const t = i / (count - 1); // 0..1 (0..255)
      if (type === 'bright') {
        // Q50: clustered far right (135..245) -> độ chói quá cao + độ tương phản thấp
        if (t >= 0.54 && t <= 0.96) {
          const u = (t - 0.75) / 0.22;
          const env = Math.max(0.15, Math.exp(-u * u * 1.4));
          normH = env * (0.55 + 0.42 * seeded(i + 10));
        }
      } else if (type === 'narrow') {
        // Q51: narrow peak in center (~105..155) -> độ tương phản thấp
        if (t >= 0.40 && t <= 0.62) {
          const u = (t - 0.51) / 0.11;
          const env = Math.max(0.2, Math.exp(-u * u * 1.1));
          normH = env * (0.62 + 0.36 * seeded(i + 50));
        }
      } else if (type === 'wide') {
        // Q52: evenly spread 0..255 -> độ tương phản cao
        normH = 0.28 + 0.24 * seeded(i + 90) + 0.12 * Math.sin(t * Math.PI);
        if (i === 1) normH = 0.65;
      }

      if (normH > 0.01) {
        const bh = Math.round(normH * (ph - 8));
        const x = px + i * bw + 0.6;
        const y = py + ph - bh;
        bars.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(1.8, bw - 1.2).toFixed(1)}" height="${bh}" fill="#6366f1"/>`);
      }
    }

    return `<svg class="diag-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
      <defs>
        <linearGradient id="grayGrad_${type}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="50%" stop-color="#94a3b8"/>
          <stop offset="100%" stop-color="#f8fafc"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#f8fafc" stroke="#334155" stroke-width="1.5"/>
      ${[0.25, 0.5, 0.75].map(f => `<line x1="${px}" y1="${py + ph * f}" x2="${px + pw}" y2="${py + ph * f}" stroke="#e2e8f0" stroke-dasharray="3 3"/>`).join('')}
      ${bars.join('')}
      <rect x="${px}" y="${py + ph + 4}" width="${pw}" height="10" fill="url(#grayGrad_${type})" stroke="#475569" stroke-width="0.8"/>
      <text x="${px}" y="${py + ph + 28}" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="600" fill="#334155">0</text>
      <text x="${px + pw * 0.39}" y="${py + ph + 28}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="600" fill="#334155">100</text>
      <text x="${px + pw * 0.78}" y="${py + ph + 28}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="600" fill="#334155">200</text>
    </svg>`;
  }

  function blockDiagramOption(steps) {
    // 3 boxes inside flow: Tín hiệu gốc -> [b1] -> [b2] -> [b3] -> Tín hiệu nén
    const boxW = 94;
    const boxH = 42;
    const gap = 22;
    const startX = 76;
    const y = 14;
    const totalW = startX + 3 * boxW + 2 * gap + 78;
    const totalH = 70;

    function arrow(x1, x2, cy) {
      return `<line x1="${x1}" y1="${cy}" x2="${x2 - 6}" y2="${cy}" stroke="currentColor" stroke-width="2.2"/>
              <polygon points="${x2},${cy} ${x2 - 8},${cy - 5} ${x2 - 8},${cy + 5}" fill="currentColor"/>`;
    }

    const cy = y + boxH / 2;
    let svg = `<svg class="opt-flow-svg" viewBox="0 0 ${totalW} ${totalH}" role="img">`;
    svg += `<text x="30" y="${cy - 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">Tín hiệu</text>`;
    svg += `<text x="30" y="${cy + 11}" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">gốc</text>`;
    svg += arrow(56, startX - 2, cy);

    steps.forEach((lines, idx) => {
      const bx = startX + idx * (boxW + gap);
      svg += `<rect x="${bx}" y="${y}" width="${boxW}" height="${boxH}" rx="7" fill="rgba(255,255,255,0.16)" stroke="currentColor" stroke-width="2"/>`;
      if (lines.length === 2) {
        svg += `<text x="${bx + boxW / 2}" y="${cy - 3}" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">${lines[0]}</text>`;
        svg += `<text x="${bx + boxW / 2}" y="${cy + 12}" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">${lines[1]}</text>`;
      } else {
        svg += `<text x="${bx + boxW / 2}" y="${cy + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">${lines[0]}</text>`;
      }
      if (idx < 2) {
        svg += arrow(bx + boxW + 2, bx + boxW + gap - 2, cy);
      }
    });

    const lastEnd = startX + 3 * boxW + 2 * gap;
    svg += arrow(lastEnd + 2, lastEnd + 22, cy);
    svg += `<text x="${lastEnd + 49}" y="${cy - 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">Tín hiệu</text>`;
    svg += `<text x="${lastEnd + 49}" y="${cy + 11}" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">nén</text>`;
    svg += '</svg>';
    return svg;
  }

  // Render real procedural bit-planes for Q48 (matching the 3 portrait bit-plane panels a, b, c)
  function renderQ48Canvas(container) {
    const panels = [
      { label: 'a)', bit: 7 }, // MSB: clean high-contrast silhouette
      { label: 'b)', bit: 6 }, // Bit 6: secondary contours
      { label: 'c)', bit: 4 }  // Lower bit: noisy fine contours
    ];
    const size = 116;

    // Build a smooth synthetic grayscale portrait field (0..255) once
    const field = new Uint8Array(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const nx = (x / size) * 2 - 1; // -1..1
        const ny = (y / size) * 2 - 1;

        // Background gradient (dark left curtain, bright vertical studio stripe, medium right)
        let v = nx < -0.52 ? 42 + 25 * (nx + 1) : nx > 0.65 ? 168 + 30 * (ny + 0.5) : 138 + 38 * nx - 18 * ny;

        // Hat brim ellipse
        const hx = (nx + 0.04) / 0.58;
        const hy = (ny + 0.45) / 0.38;
        const hatDist = hx * hx + hy * hy;
        if (hatDist < 1.0) {
          v = 205 - 55 * Math.sqrt(hatDist) + 22 * Math.sin(nx * 14 + ny * 9);
        }

        // Feather / dark band on right of hat
        const fx = (nx - 0.34) / 0.24;
        const fy = (ny + 0.20) / 0.42;
        if (fx * fx + fy * fy < 1.0) {
          v = 85 + 45 * Math.sin(nx * 24 - ny * 18) * Math.cos(ny * 12);
        }

        // Face oval (bright warm tone)
        const fcx = (nx + 0.05) / 0.32;
        const fcy = (ny - 0.02) / 0.38;
        const faceDist = fcx * fcx + fcy * fcy;
        if (faceDist < 1.0) {
          v = 218 - 48 * faceDist - 24 * fcx;
          // Eyes & mouth subtle shading
          const eye1 = ((nx + 0.13) / 0.07) ** 2 + ((ny + 0.04) / 0.035) ** 2;
          const eye2 = ((nx - 0.06) / 0.07) ** 2 + ((ny + 0.03) / 0.035) ** 2;
          const mouth = ((nx + 0.03) / 0.09) ** 2 + ((ny - 0.19) / 0.035) ** 2;
          if (eye1 < 1 || eye2 < 1) v -= 95;
          if (mouth < 1) v -= 68;
        }

        // Shoulder & neck
        const shx = (nx + 0.05) / 0.58;
        const shy = (ny - 0.72) / 0.46;
        if (shx * shx + shy * shy < 1.0 && ny > 0.22) {
          v = 192 - 62 * Math.abs(nx + 0.02) - 25 * (ny - 0.3);
        }

        // Dark hair strands on left
        if (nx > -0.45 && nx < -0.22 && ny > -0.22 && ny < 0.78) {
          v = 56 + 22 * Math.sin(ny * 16 + nx * 10);
        }

        // Fine film grain
        const grain = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        v += ((grain - Math.floor(grain)) - 0.5) * 14;
        field[y * size + x] = Math.max(0, Math.min(255, Math.round(v)));
      }
    }

    const canvases = container.querySelectorAll('canvas[data-q48-bit]');
    canvases.forEach((cvs) => {
      const bit = Number(cvs.getAttribute('data-q48-bit'));
      const ctx = cvs.getContext('2d');
      const img = ctx.createImageData(size, size);
      for (let i = 0; i < field.length; i++) {
        const on = (field[i] >> bit) & 1;
        const px = on ? 245 : 15;
        const off = i * 4;
        img.data[off] = px;
        img.data[off + 1] = px;
        img.data[off + 2] = px;
        img.data[off + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    });
  }

  // Render real grayscale architectural scene (a) & actual mask e) filtered edge result (b) for Q107
  function renderQ107Canvas(container) {
    const w = 124;
    const h = 112;
    const src = new Float32Array(w * h);

    // Draw synthetic grayscale scene matching page 20 (a): tiled wall, curved metallic pipe bottom-left, diagonal rods top-right
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        // Subtle tiled brick wall background
        let v = 178;
        if (y % 18 === 0 || (x + (Math.floor(y / 18) % 2) * 14) % 28 === 0) {
          v = 148;
        }
        // Dark vertical beam on right
        if (x > 96 && x < 103) v = 78;

        // Diagonal rods forming X in top-right (similar to original photo)
        // Rod 1: 135 deg (\) top-left to bottom-right -> highlighted strongly by mask e!
        const d1 = Math.abs((x - 95) - (y - 12));
        if (d1 < 3.4 && x > 74 && y < 70) v = 42;
        // Rod 2: 45 deg (/) bottom-left to top-right
        const d2 = Math.abs((x - 108) + (y - 14));
        if (d2 < 2.8 && x > 82 && y < 52) v = 52;

        // Curved thick pipe arcing from top-left-ish down to bottom-center
        const cx = 14;
        const cy = 116;
        const dist = Math.hypot(x - cx, y - cy);
        if (dist > 44 && dist < 74) {
          const u = (dist - 44) / 30; // 0 inner edge -> 1 outer edge
          // Metallic cylinder shading: dark underside, bright top sheen
          v = 95 + 118 * Math.sin(u * Math.PI);
        }

        // Small horizontal support bar bottom-right
        if (y > 92 && y < 102 && x > 70) v = 86;

        src[y * w + x] = v;
      }
    }

    // Apply exact mask e: [[0, -1, -1], [1, 0, -1], [1, 1, 0]]
    const maskE = [
      [0, -1, -1],
      [1, 0, -1],
      [1, 1, 0]
    ];
    const dst = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        let acc = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            acc += src[(y + ky) * w + (x + kx)] * maskE[ky + 1][kx + 1];
          }
        }
        // Highlight directional response (matches dark background + crisp bright white edges in b)
        dst[y * w + x] = Math.max(0, Math.min(255, Math.abs(acc) * 1.15));
      }
    }

    const cvsA = container.querySelector('canvas[data-q107="a"]');
    const cvsB = container.querySelector('canvas[data-q107="b"]');
    if (cvsA) {
      const ctx = cvsA.getContext('2d');
      const img = ctx.createImageData(w, h);
      for (let i = 0; i < src.length; i++) {
        const val = Math.round(src[i]);
        img.data[i * 4] = val;
        img.data[i * 4 + 1] = val;
        img.data[i * 4 + 2] = val;
        img.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    }
    if (cvsB) {
      const ctx = cvsB.getContext('2d');
      const img = ctx.createImageData(w, h);
      for (let i = 0; i < dst.length; i++) {
        const val = Math.round(dst[i]);
        img.data[i * 4] = val;
        img.data[i * 4 + 1] = val;
        img.data[i * 4 + 2] = val;
        img.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    }
  }

  const DIAGRAMS = {
    q38() {
      return gridBox([
        [1, 1, 0],
        [0, 1, 0],
        [1, 0, 0]
      ]);
    },

    q39() {
      return gridBox(
        [
          [1, 1, 1],
          [0, 1, 0],
          [1, 0, 0]
        ],
        40,
        40,
        [
          [0, 0, 0, 1],
          [0, 1, 0, 2],
          [0, 1, 1, 1],
          [0, 2, 1, 1],
          [1, 1, 2, 0]
        ]
      );
    },

    q40() {
      return gridBox(
        [
          [0, 1, 1],
          [0, 1, 0],
          [1, 0, 0]
        ],
        40,
        40,
        [
          [0, 1, 0, 2],
          [0, 1, 1, 1],
          [1, 1, 2, 0]
        ]
      );
    },

    q41() {
      const rows = [
        [0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 1, 0, 0, 1, 0, 0],
        [0, 0, 1, 0, 1, 1, 0, 0],
        [0, 1, 1, 1, 0, 0, 0, 0]
      ];
      const cell = 34;
      const ox = 8;
      const oy = 26;
      const w = 8 * cell + ox * 2;
      const h = 4 * cell + oy + 8;
      let svg = `<svg class="diag-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">`;
      svg += `<text x="${ox + 2 * cell}" y="17" text-anchor="middle" font-family="'Be Vietnam Pro', sans-serif" font-size="13" font-weight="800" fill="#1e293b">S1</text>`;
      svg += `<text x="${ox + 6 * cell}" y="17" text-anchor="middle" font-family="'Be Vietnam Pro', sans-serif" font-size="13" font-weight="800" fill="#1e293b">S2</text>`;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 8; c++) {
          const x = ox + c * cell;
          const y = oy + r * cell;
          const v = rows[r][c];
          const bg = v === 1 ? (c < 4 ? '#dbeafe' : '#fce7f3') : '#ffffff';
          const fg = v === 1 ? (c < 4 ? '#1d4ed8' : '#be185d') : '#475569';
          svg += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${bg}" stroke="#64748b" stroke-width="1"/>`;
          svg += `<text x="${x + cell / 2}" y="${y + cell / 2 + 5}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="${v === 1 ? '800' : '500'}" fill="${fg}">${v}</text>`;
        }
      }
      svg += `<rect x="${ox}" y="${oy}" width="${8 * cell}" height="${4 * cell}" fill="none" stroke="#0f172a" stroke-width="2.5"/>`;
      svg += `<line x1="${ox + 4 * cell}" y1="${oy}" x2="${ox + 4 * cell}" y2="${oy + 4 * cell}" stroke="#0f172a" stroke-width="2.5"/>`;
      svg += '</svg>';
      return svg;
    },

    q42_44() {
      return gridBox(
        [
          [1, 1, 0, 0],
          ['x', 0, 1, 0],
          [0, 1, 1, 0],
          [0, 0, 1, 'y']
        ],
        34,
        34
      );
    },

    q47() {
      return `<svg class="diag-svg" viewBox="0 0 210 190" width="210" height="190" role="img">
        <defs>
          <linearGradient id="g47x" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#f1f5f9"/>
          </linearGradient>
          <linearGradient id="g47y" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#f1f5f9"/>
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="206" height="186" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- Grid -->
        ${[0, 1, 2, 3, 4].map(i => `
          <line x1="${44 + i * 32}" y1="30" x2="${44 + i * 32}" y2="158" stroke="#e2e8f0" stroke-width="1"/>
          <line x1="44" y1="${30 + i * 32}" x2="172" y2="${30 + i * 32}" stroke="#e2e8f0" stroke-width="1"/>
        `).join('')}
        <!-- Axes -->
        <line x1="44" y1="158" x2="188" y2="158" stroke="#0f172a" stroke-width="2"/>
        <polygon points="194,158 186,154 186,162" fill="#0f172a"/>
        <line x1="44" y1="158" x2="44" y2="18" stroke="#0f172a" stroke-width="2"/>
        <polygon points="44,12 40,20 48,20" fill="#0f172a"/>
        <!-- Negative transform line -->
        <line x1="44" y1="30" x2="172" y2="158" stroke="#4f46e5" stroke-width="3" stroke-dasharray="6 4"/>
        <!-- Gradient bars -->
        <rect x="44" y="164" width="128" height="9" fill="url(#g47x)" stroke="#475569" stroke-width="0.8"/>
        <rect x="29" y="30" width="9" height="128" fill="url(#g47y)" stroke="#475569" stroke-width="0.8"/>
        <text x="52" y="22" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" fill="#0f172a">s = T(r)</text>
        <text x="184" y="149" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" fill="#0f172a">r</text>
      </svg>`;
    },

    q48() {
      return `<div class="bitplane-row">
        <figure class="bp-card"><canvas width="116" height="116" data-q48-bit="7"></canvas><figcaption>a)</figcaption></figure>
        <figure class="bp-card"><canvas width="116" height="116" data-q48-bit="6"></canvas><figcaption>b)</figcaption></figure>
        <figure class="bp-card"><canvas width="116" height="116" data-q48-bit="4"></canvas><figcaption>c)</figcaption></figure>
      </div>`;
    },

    q50() { return histogramSvg('bright'); },
    q51() { return histogramSvg('narrow'); },
    q52() { return histogramSvg('wide'); },

    q62_a() { return blockDiagramOption([['Bộ mã', 'hóa'], ['Bộ lượng', 'tử hóa'], ['Bộ chuyển', 'đổi']]); },
    q62_b() { return blockDiagramOption([['Bộ chuyển', 'đổi'], ['Bộ lượng', 'tử hóa'], ['Bộ mã', 'hóa']]); },
    q62_c() { return blockDiagramOption([['Bộ mã', 'hóa'], ['Bộ chuyển', 'đổi'], ['Bộ lượng', 'tử hóa']]); },
    q62_d() { return blockDiagramOption([['Bộ lượng', 'tử hóa'], ['Bộ chuyển', 'đổi'], ['Bộ mã', 'hóa']]); },

    q87_88() {
      return `<svg class="diag-svg" viewBox="0 0 220 205" width="220" height="205" role="img">
        <defs>
          <linearGradient id="g87x" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#f1f5f9"/>
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="216" height="201" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- Grid -->
        ${[0, 1, 2, 3, 4].map(i => `
          <line x1="${40 + i * 34}" y1="30" x2="${40 + i * 34}" y2="166" stroke="#e2e8f0" stroke-width="1"/>
          <line x1="40" y1="${30 + i * 34}" x2="176" y2="${30 + i * 34}" stroke="#e2e8f0" stroke-width="1"/>
        `).join('')}
        <!-- Axes -->
        <line x1="40" y1="166" x2="196" y2="166" stroke="#0f172a" stroke-width="2"/>
        <polygon points="202,166 194,162 194,170" fill="#0f172a"/>
        <line x1="40" y1="166" x2="40" y2="18" stroke="#0f172a" stroke-width="2"/>
        <polygon points="40,12 36,20 44,20" fill="#0f172a"/>
        <!-- Identity diagonal reference -->
        <line x1="40" y1="166" x2="176" y2="30" stroke="#94a3b8" stroke-width="1.5"/>
        <!-- Curve 1: shifted upward parallel line (increases brightness only) -->
        <line x1="40" y1="132" x2="142" y2="30" stroke="#0284c7" stroke-width="2.6" stroke-dasharray="5 3"/>
        <text x="53" y="106" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#0284c7">1</text>
        <!-- Curve 2: steeper upward line/curve (increases brightness AND contrast) -->
        <path d="M 40 158 C 70 118, 108 58, 152 30" fill="none" stroke="#16a34a" stroke-width="2.6" stroke-dasharray="8 4"/>
        <text x="58" y="142" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#16a34a">2</text>
        <!-- Curve 3: S-curve (sigmoid) centered at m (increases contrast) -->
        <path d="M 40 166 C 95 166, 98 124, 108 98 C 118 72, 126 30, 176 30" fill="none" stroke="#dc2626" stroke-width="2.8"/>
        <text x="103" y="156" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#dc2626">3</text>
        <text x="132" y="88" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" fill="#dc2626">T(r)</text>
        <!-- Bottom gradient & m label -->
        <rect x="40" y="172" width="136" height="8" fill="url(#g87x)" stroke="#475569" stroke-width="0.8"/>
        <line x1="108" y1="166" x2="108" y2="180" stroke="#0f172a" stroke-width="1.5"/>
        <text x="108" y="195" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" fill="#0f172a">m</text>
        <text x="48" y="22" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" fill="#0f172a">s = T(r)</text>
        <text x="192" y="156" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" fill="#0f172a">r</text>
      </svg>`;
    },

    q89() {
      return `<svg class="diag-svg" viewBox="0 0 220 192" width="220" height="192" role="img">
        <rect x="2" y="2" width="216" height="188" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="46" y="26" width="132" height="128" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.2"/>
        <!-- Axes -->
        <line x1="46" y1="154" x2="196" y2="154" stroke="#0f172a" stroke-width="2"/>
        <line x1="46" y1="154" x2="46" y2="18" stroke="#0f172a" stroke-width="2"/>
        <!-- Faint diagonal -->
        <line x1="46" y1="154" x2="178" y2="26" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4 3"/>
        <!-- Vertical guides A, B -->
        <line x1="86" y1="154" x2="86" y2="50" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>
        <line x1="120" y1="154" x2="120" y2="50" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>
        <!-- Slicing curve WITH background preserved -->
        <polyline points="46,154 86,115 86,52 120,52 120,82 178,26" fill="none" stroke="#dc2626" stroke-width="3" stroke-linejoin="round"/>
        <text x="36" y="32" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#0f172a">L-1</text>
        <text x="34" y="94" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" fill="#0f172a">s</text>
        <text x="38" y="158" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#0f172a">0</text>
        <text x="86" y="172" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="800" fill="#0f172a">A</text>
        <text x="120" y="172" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="800" fill="#0f172a">B</text>
        <text x="178" y="172" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#0f172a">L-1</text>
        <text x="195" y="148" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" fill="#0f172a">r</text>
        <text x="138" y="88" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" fill="#dc2626">T(r)</text>
      </svg>`;
    },

    q90() {
      return `<svg class="diag-svg" viewBox="0 0 220 192" width="220" height="192" role="img">
        <rect x="2" y="2" width="216" height="188" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="46" y="26" width="132" height="128" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.2"/>
        <!-- Axes -->
        <line x1="46" y1="154" x2="196" y2="154" stroke="#0f172a" stroke-width="2"/>
        <line x1="46" y1="154" x2="46" y2="18" stroke="#0f172a" stroke-width="2"/>
        <!-- Slicing curve WITHOUT background (low flat outside [A, B]) -->
        <polyline points="46,144 86,144 86,52 120,52 120,144 178,144" fill="none" stroke="#dc2626" stroke-width="3" stroke-linejoin="round"/>
        <text x="36" y="32" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#0f172a">L-1</text>
        <text x="34" y="94" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" fill="#0f172a">s</text>
        <text x="38" y="158" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#0f172a">0</text>
        <text x="86" y="172" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="800" fill="#0f172a">A</text>
        <text x="120" y="172" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="800" fill="#0f172a">B</text>
        <text x="178" y="172" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#0f172a">L-1</text>
        <text x="195" y="148" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" fill="#0f172a">r</text>
        <text x="130" y="74" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" fill="#dc2626">T(r)</text>
      </svg>`;
    },

    q96() {
      function miniMatrixBox(title, rows, circledTopLeft = false, prefixFrac = false) {
        const cols = rows[0].length;
        const cells = rows
          .map((row, r) =>
            row
              .map((val, c) => {
                const isCircle = circledTopLeft && r === 0 && c === 0;
                return `<span class="q96-cell ${isCircle ? 'q96-circle' : ''}">${val}</span>`;
              })
              .join('')
          )
          .join('');
        return `<div class="q96-item">
          <div class="q96-body">
            ${prefixFrac ? '<span class="q96-frac"><span class="math-frac"><span class="frac-num">1</span><span class="frac-den">4</span></span> &times;</span>' : ''}
            <div class="q96-box" style="grid-template-columns:repeat(${cols},minmax(28px,auto))">${cells}</div>
          </div>
          <div class="q96-cap">${title}</div>
        </div>`;
      }

      return `<div class="q96-wrap">
        <div class="q96-top">
          ${miniMatrixBox('Ma trận ảnh', [[2, 2, 0], [2, 0, 0], [0, 0, 2]])}
          ${miniMatrixBox('Mặt nạ lọc', [[1, 1], [1, 1]], true, true)}
        </div>
        <div class="q96-choices">
          ${miniMatrixBox('a)', [['1,5', '0,5', '0'], ['0,5', '1,0', '0,5'], ['0', '0,5', '0,5']])}
          ${miniMatrixBox('b)', [['1,5', '0,5', '0'], ['0,5', '0,5', '0,5'], ['0', '0,5', '0,5']])}
          ${miniMatrixBox('c)', [['1,5', '0,5', '0'], ['0,5', '1,5', '0,5'], ['0', '0,5', '0,5']])}
        </div>
      </div>`;
    },

    q99() {
      return maskTable([
        [0, 1, 0],
        [1, -4, 1],
        [0, 1, 0]
      ], true);
    },

    q100() {
      return maskTable([
        [0, -1, 0],
        [-1, 5, -1],
        [0, -1, 0]
      ], true);
    },

    q106() {
      return maskTable([
        [0, 1, 2],
        [-1, 0, 1],
        [-2, -1, 0]
      ], true);
    },

    q107() {
      return `<div class="q107-wrap">
        <div class="q107-imgs">
          <figure class="bp-card"><canvas width="124" height="112" data-q107="a"></canvas><figcaption>a) Ảnh gốc</figcaption></figure>
          <figure class="bp-card"><canvas width="124" height="112" data-q107="b"></canvas><figcaption>b) Ảnh kết quả</figcaption></figure>
        </div>
        <div class="q107-masks">
          <figure class="q107-m">${maskTable([[-1, -1, 0], [-1, 0, 1], [0, 1, 1]])}<figcaption>c)</figcaption></figure>
          <figure class="q107-m">${maskTable([[0, 1, 1], [-1, 0, 1], [-1, -1, 0]])}<figcaption>d)</figcaption></figure>
          <figure class="q107-m">${maskTable([[0, -1, -1], [1, 0, -1], [1, 1, 0]])}<figcaption>e)</figcaption></figure>
        </div>
      </div>`;
    },

    q108() {
      return `<svg class="diag-svg" viewBox="0 0 340 132" width="340" height="132" role="img">
        <rect x="2" y="2" width="336" height="128" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- Baseline AD -->
        <line x1="36" y1="104" x2="306" y2="86" stroke="#1e293b" stroke-width="2"/>
        <!-- Perpendicular H1 from B(112, 34) to AD -->
        <line x1="112" y1="34" x2="116" y2="98.6" stroke="#4f46e5" stroke-width="1.8" stroke-dasharray="4 3"/>
        <polyline points="115.6,90 124,89.4 124.5,98" fill="none" stroke="#4f46e5" stroke-width="1.4"/>
        <!-- Perpendicular H2 from C(208, 46) to AD -->
        <line x1="208" y1="46" x2="211" y2="92.3" stroke="#0d9488" stroke-width="1.8" stroke-dasharray="4 3"/>
        <polyline points="210.5,84 219,83.4 219.5,91.7" fill="none" stroke="#0d9488" stroke-width="1.4"/>
        <!-- Dots -->
        <circle cx="36" cy="104" r="5" fill="#0f172a"/>
        <circle cx="112" cy="34" r="5" fill="#0f172a"/>
        <circle cx="208" cy="46" r="5" fill="#0f172a"/>
        <circle cx="306" cy="86" r="5" fill="#0f172a"/>
        <!-- Labels -->
        <text x="26" y="88" font-family="'Be Vietnam Pro', sans-serif" font-size="14" font-weight="800" fill="#0f172a">A</text>
        <text x="108" y="24" text-anchor="middle" font-family="'Be Vietnam Pro', sans-serif" font-size="14" font-weight="800" fill="#0f172a">B</text>
        <text x="208" y="34" text-anchor="middle" font-family="'Be Vietnam Pro', sans-serif" font-size="14" font-weight="800" fill="#0f172a">C</text>
        <text x="306" y="74" text-anchor="middle" font-family="'Be Vietnam Pro', sans-serif" font-size="14" font-weight="800" fill="#0f172a">D</text>
        <text x="126" y="70" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" fill="#4f46e5">H1</text>
        <text x="220" y="72" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" fill="#0d9488">H2</text>
      </svg>`;
    },

    q109() {
      return `<svg class="diag-svg" viewBox="0 0 215 178" width="215" height="178" role="img">
        <rect x="2" y="2" width="211" height="174" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- Axes -->
        <line x1="42" y1="146" x2="192" y2="146" stroke="#0f172a" stroke-width="2"/>
        <polygon points="198,146 190,142 190,150" fill="#0f172a"/>
        <line x1="42" y1="146" x2="42" y2="20" stroke="#0f172a" stroke-width="2"/>
        <polygon points="42,14 38,22 46,22" fill="#0f172a"/>
        <!-- Ticks -->
        <line x1="37" y1="42" x2="47" y2="42" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="102" y1="141" x2="102" y2="151" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="162" y1="141" x2="162" y2="151" stroke="#0f172a" stroke-width="1.5"/>
        <!-- Vertical dashed line through A, B, C at x=0.5 -->
        <line x1="102" y1="54" x2="102" y2="146" stroke="#4f46e5" stroke-width="2" stroke-dasharray="5 4"/>
        <!-- Points A, B, C -->
        <circle cx="102" cy="74" r="5" fill="#dc2626"/>
        <circle cx="102" cy="118" r="5" fill="#dc2626"/>
        <circle cx="102" cy="146" r="5" fill="#dc2626"/>
        <!-- Labels -->
        <text x="50" y="24" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" fill="#0f172a">y</text>
        <text x="190" y="137" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" fill="#0f172a">x</text>
        <text x="33" y="46" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="600" fill="#334155">1.0</text>
        <text x="34" y="160" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="600" fill="#334155">0</text>
        <text x="102" y="164" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" fill="#0f172a">0.5</text>
        <text x="162" y="164" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="600" fill="#334155">1.0</text>
        <text x="113" y="78" font-family="'Be Vietnam Pro', sans-serif" font-size="13" font-weight="800" fill="#dc2626">A</text>
        <text x="113" y="122" font-family="'Be Vietnam Pro', sans-serif" font-size="13" font-weight="800" fill="#dc2626">B</text>
        <text x="113" y="142" font-family="'Be Vietnam Pro', sans-serif" font-size="13" font-weight="800" fill="#dc2626">C</text>
      </svg>`;
    },

    q111() {
      // Equilateral triangle: G(110, 26), B(40, 148), R(180, 148)
      // Midpoints: 1 on GB (75, 87), 2 on GR (145, 87), 3 on BR (110, 148)
      // Centroid 0: (110, 107.3)
      return `<svg class="diag-svg" viewBox="0 0 220 176" width="220" height="176" role="img">
        <defs>
          <radialGradient id="rgbCenter" cx="50%" cy="62%" r="55%">
            <stop offset="0%" stop-color="#f8fafc"/>
            <stop offset="100%" stop-color="#e2e8f0"/>
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="216" height="172" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <polygon points="110,26 40,148 180,148" fill="url(#rgbCenter)" stroke="#0f172a" stroke-width="2.2"/>
        <!-- Medians -->
        <line x1="110" y1="26" x2="110" y2="148" stroke="#475569" stroke-width="1.4"/>
        <line x1="40" y1="148" x2="145" y2="87" stroke="#475569" stroke-width="1.4"/>
        <line x1="180" y1="148" x2="75" y2="87" stroke="#475569" stroke-width="1.4"/>
        <!-- Vertices -->
        <circle cx="110" cy="26" r="4.5" fill="#16a34a"/>
        <circle cx="40" cy="148" r="4.5" fill="#2563eb"/>
        <circle cx="180" cy="148" r="4.5" fill="#dc2626"/>
        <!-- Numbered points 0, 1, 2, 3 -->
        <circle cx="110" cy="107.3" r="4.5" fill="#0f172a"/>
        <circle cx="75" cy="87" r="3.5" fill="#0f172a"/>
        <circle cx="145" cy="87" r="3.5" fill="#0f172a"/>
        <circle cx="110" cy="148" r="3.5" fill="#0f172a"/>
        <!-- Labels -->
        <text x="110" y="18" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="800" fill="#16a34a">G</text>
        <text x="27" y="156" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="800" fill="#2563eb">B</text>
        <text x="193" y="156" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="800" fill="#dc2626">R</text>
        <text x="119" y="102" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#0f172a">0</text>
        <text x="64" y="84" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#0f172a">1</text>
        <text x="156" y="84" text-anchor="start" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#0f172a">2</text>
        <text x="110" y="164" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#0f172a">3</text>
      </svg>`;
    }
  };

  window.QUIZ_DIAGRAMS = {
    render(key) {
      if (!key || !DIAGRAMS[key]) return '';
      return DIAGRAMS[key]();
    },
    hydrateCanvases(root) {
      if (!root) return;
      if (root.querySelector('canvas[data-q48-bit]')) {
        renderQ48Canvas(root);
      }
      if (root.querySelector('canvas[data-q107]')) {
        renderQ107Canvas(root);
      }
    }
  };
})();
