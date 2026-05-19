/* ============================================================
   SVG 차트 라이브러리 (외부 의존성 없음)
   ============================================================ */

const TFColors = {
  text: "#1F2937",
  text2: "#4B5563",
  muted: "#9CA3AF",
  border: "#E4E7EC",
  borderSoft: "#EFF1F4",
  surface: "#FFFFFF",
  primary: "#1E3A5F",
  primary2: "#2E4F7A",
  accent:  "#4A6FA5",
  accentSoft: "#EAF0F7",
  success: "#2F7A4E",
  warning: "#B47514",
  danger:  "#B53A2C",
  info:    "#3B6E94",
  purple:  "#6E4B91"
};

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
}

function maxOf(arr) { return Math.max(...arr.filter(v => v !== null && v !== undefined && !isNaN(v))); }
function minOf(arr) { return Math.min(...arr.filter(v => v !== null && v !== undefined && !isNaN(v))); }

/* ---------- 스파크라인 ---------- */
function drawSparkline(container, data, color = TFColors.accent) {
  if (!container) return;
  const w = container.clientWidth || 180, h = container.clientHeight || 28;
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: "100%" });
  const max = maxOf(data), min = minOf(data);
  const range = max - min || 1;
  const step = w / (data.length - 1);
  let path = "";
  data.forEach((v, i) => {
    const x = i * step;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    path += (i === 0 ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1) + " ";
  });
  const area = svgEl("path", { d: path + `L ${w},${h} L 0,${h} Z`, fill: color, "fill-opacity": "0.1" });
  const line = svgEl("path", { d: path, fill: "none", stroke: color, "stroke-width": "1.6", "stroke-linejoin": "round" });
  const lastX = (data.length - 1) * step;
  const lastY = h - ((data[data.length - 1] - min) / range) * (h - 4) - 2;
  const dot = svgEl("circle", { cx: lastX, cy: lastY, r: 2.5, fill: color });

  svg.appendChild(area);
  svg.appendChild(line);
  svg.appendChild(dot);
  container.innerHTML = "";
  container.appendChild(svg);
}

/* ---------- 선/영역 차트 ---------- */
function drawLineChart(container, opts) {
  if (!container) return;
  const { months, series, unit } = opts;
  const w = container.clientWidth || 720, h = container.clientHeight || 280;
  const pad = { t: 14, r: 16, b: 30, l: 44 };
  const innerW = w - pad.l - pad.r, innerH = h - pad.t - pad.b;
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: "100%" });

  const allVals = series.flatMap(s => s.data).filter(v => v !== null && v !== undefined);
  const yMaxRaw = maxOf(allVals);
  const yMax = yMaxRaw < 10 ? Math.ceil(yMaxRaw * 1.1 * 10) / 10 : Math.ceil(yMaxRaw / 100) * 100;
  const xCount = months.length;
  const xStep = innerW / (xCount - 1);

  const yTicks = 4;
  for (let i = 0; i <= yTicks; i++) {
    const yVal = (yMax / yTicks) * (yTicks - i);
    const yPx = pad.t + (innerH / yTicks) * i;
    svg.appendChild(svgEl("line", { x1: pad.l, x2: w - pad.r, y1: yPx, y2: yPx, stroke: TFColors.borderSoft }));
    const t = svgEl("text", { x: pad.l - 8, y: yPx + 3, "text-anchor": "end", "font-family": "JetBrains Mono", "font-size": "10", fill: TFColors.muted });
    t.textContent = yMax < 10 ? yVal.toFixed(1) : Math.round(yVal);
    svg.appendChild(t);
  }

  months.forEach((m, i) => {
    const x = pad.l + i * xStep;
    const t = svgEl("text", { x, y: h - 8, "text-anchor": "middle", "font-family": "Pretendard Variable, Pretendard", "font-size": "10.5", fill: TFColors.muted });
    t.textContent = m;
    svg.appendChild(t);
  });

  series.forEach(s => {
    let path = "";
    let started = false;
    s.data.forEach((v, i) => {
      if (v === null || v === undefined) return;
      const x = pad.l + i * xStep;
      const y = pad.t + innerH - (v / yMax) * innerH;
      path += (!started ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1) + " ";
      started = true;
    });

    if (s.style === "area") {
      const firstIdx = s.data.findIndex(v => v !== null && v !== undefined);
      const lastIdx = s.data.length - 1 - [...s.data].reverse().findIndex(v => v !== null && v !== undefined);
      const areaPath = path +
        `L ${pad.l + lastIdx * xStep},${pad.t + innerH} ` +
        `L ${pad.l + firstIdx * xStep},${pad.t + innerH} Z`;
      svg.appendChild(svgEl("path", { d: areaPath, fill: s.color, "fill-opacity": "0.1" }));
    }

    svg.appendChild(svgEl("path", {
      d: path,
      fill: "none",
      stroke: s.color,
      "stroke-width": s.style === "dashed" ? "1.4" : "2",
      "stroke-dasharray": s.style === "dashed" ? "4,4" : "none",
      "stroke-linejoin": "round"
    }));

    s.data.forEach((v, i) => {
      if (v === null || v === undefined) return;
      const x = pad.l + i * xStep;
      const y = pad.t + innerH - (v / yMax) * innerH;
      svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 2.4, fill: TFColors.surface, stroke: s.color, "stroke-width": "1.5" }));
    });
  });

  container.innerHTML = "";
  container.appendChild(svg);
}

/* ---------- 도넛 차트 ---------- */
function drawDonut(container, labels, values, colors, centerLabel) {
  if (!container) return;
  const w = container.clientWidth || 320, h = container.clientHeight || 280;
  const cx = w / 2, cy = h / 2;
  const radius = Math.min(w, h) / 2 - 24;
  const inner = radius * 0.64;
  const total = values.reduce((a, b) => a + b, 0);
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: "100%" });

  if (total === 0) {
    const t = svgEl("text", { x: cx, y: cy, "text-anchor": "middle", "font-family": "Pretendard Variable", "font-size": "13", fill: TFColors.muted });
    t.textContent = "데이터 없음";
    svg.appendChild(t);
  } else {
    let startAngle = -Math.PI / 2;
    values.forEach((v, i) => {
      if (v === 0) return;
      const frac = v / total;
      const endAngle = startAngle + frac * Math.PI * 2;
      const x1 = cx + radius * Math.cos(startAngle), y1 = cy + radius * Math.sin(startAngle);
      const x2 = cx + radius * Math.cos(endAngle),   y2 = cy + radius * Math.sin(endAngle);
      const x3 = cx + inner  * Math.cos(endAngle),   y3 = cy + inner  * Math.sin(endAngle);
      const x4 = cx + inner  * Math.cos(startAngle), y4 = cy + inner  * Math.sin(startAngle);
      const largeArc = frac > 0.5 ? 1 : 0;
      const d = `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${inner} ${inner} 0 ${largeArc} 0 ${x4} ${y4} Z`;
      svg.appendChild(svgEl("path", { d, fill: colors[i % colors.length] }));
      startAngle = endAngle;
    });
  }

  const center = svgEl("text", { x: cx, y: cy - 2, "text-anchor": "middle", "font-family": "Pretendard Variable", "font-size": "26", "font-weight": "700", fill: TFColors.text });
  center.textContent = total;
  const sub = svgEl("text", { x: cx, y: cy + 16, "text-anchor": "middle", "font-family": "Pretendard Variable", "font-size": "10.5", fill: TFColors.muted });
  sub.textContent = centerLabel || "합계";
  svg.appendChild(center);
  svg.appendChild(sub);

  container.innerHTML = "";
  container.appendChild(svg);
}

/* ---------- 수평 바 ---------- */
function drawHBars(container, labels, values, colors, suffix = "%") {
  if (!container) return;
  const w = container.clientWidth || 320, h = container.clientHeight || 280;
  const pad = { t: 8, r: 44, b: 8, l: 110 };
  const innerW = w - pad.l - pad.r;
  const rowH = (h - pad.t - pad.b) / labels.length;
  const max = maxOf(values) || 1;
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: "100%" });

  labels.forEach((label, i) => {
    const y = pad.t + i * rowH + rowH / 2;
    const v = values[i];
    const barW = (v / max) * innerW;
    const lbl = svgEl("text", { x: pad.l - 12, y: y + 4, "text-anchor": "end", "font-family": "Pretendard Variable", "font-size": "12.5", fill: TFColors.text });
    lbl.textContent = label;
    svg.appendChild(lbl);
    svg.appendChild(svgEl("rect", { x: pad.l, y: y - 7, width: innerW, height: 14, fill: "#F1F3F6", rx: 3 }));
    svg.appendChild(svgEl("rect", { x: pad.l, y: y - 7, width: barW, height: 14, fill: colors[i % colors.length], rx: 3 }));
    const val = svgEl("text", { x: pad.l + barW + 8, y: y + 4, "font-family": "JetBrains Mono", "font-size": "11", fill: TFColors.text });
    val.textContent = v + suffix;
    svg.appendChild(val);
  });

  container.innerHTML = "";
  container.appendChild(svg);
}

/* ---------- 그룹 막대 ---------- */
function drawGroupedBars(container, categories, seriesA, seriesB, labelA, labelB) {
  if (!container) return;
  const w = container.clientWidth || 600, h = container.clientHeight || 280;
  const pad = { t: 14, r: 16, b: 40, l: 40 };
  const innerW = w - pad.l - pad.r, innerH = h - pad.t - pad.b;
  const all = [...seriesA, ...seriesB];
  const yMax = Math.ceil((maxOf(all) || 1) * 1.05 / 50) * 50;
  const groupW = innerW / categories.length;
  const barW = (groupW - 18) / 2;
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: "100%" });

  for (let i = 0; i <= 4; i++) {
    const yPx = pad.t + (innerH / 4) * i;
    const yVal = yMax - (yMax / 4) * i;
    svg.appendChild(svgEl("line", { x1: pad.l, x2: w - pad.r, y1: yPx, y2: yPx, stroke: TFColors.borderSoft }));
    const t = svgEl("text", { x: pad.l - 8, y: yPx + 3, "text-anchor": "end", "font-family": "JetBrains Mono", "font-size": "10", fill: TFColors.muted });
    t.textContent = yVal;
    svg.appendChild(t);
  }

  categories.forEach((cat, i) => {
    const groupX = pad.l + i * groupW + 9;
    const aH = (seriesA[i] / yMax) * innerH;
    const bH = (seriesB[i] / yMax) * innerH;
    svg.appendChild(svgEl("rect", { x: groupX, y: pad.t + innerH - aH, width: barW, height: aH, fill: TFColors.primary, rx: 2 }));
    svg.appendChild(svgEl("rect", { x: groupX + barW + 4, y: pad.t + innerH - bH, width: barW, height: bH, fill: TFColors.accent, rx: 2 }));
    const t = svgEl("text", { x: groupX + barW + 2, y: h - 22, "text-anchor": "middle", "font-family": "Pretendard Variable", "font-size": "11", fill: TFColors.text });
    t.textContent = cat;
    svg.appendChild(t);
  });

  // 범례
  const lgY = h - 6;
  svg.appendChild(svgEl("rect", { x: pad.l, y: lgY - 6, width: 10, height: 6, fill: TFColors.primary }));
  const t1 = svgEl("text", { x: pad.l + 14, y: lgY - 1, "font-family": "Pretendard Variable", "font-size": "10.5", fill: TFColors.muted });
  t1.textContent = labelA;
  svg.appendChild(t1);
  svg.appendChild(svgEl("rect", { x: pad.l + 130, y: lgY - 6, width: 10, height: 6, fill: TFColors.accent }));
  const t2 = svgEl("text", { x: pad.l + 144, y: lgY - 1, "font-family": "Pretendard Variable", "font-size": "10.5", fill: TFColors.muted });
  t2.textContent = labelB;
  svg.appendChild(t2);

  container.innerHTML = "";
  container.appendChild(svg);
}

/* ---------- 단순 막대 (수직) ---------- */
function drawVBars(container, categories, values, color = TFColors.accent, suffix = "") {
  if (!container) return;
  const w = container.clientWidth || 600, h = container.clientHeight || 240;
  const pad = { t: 14, r: 16, b: 36, l: 40 };
  const innerW = w - pad.l - pad.r, innerH = h - pad.t - pad.b;
  const yMax = Math.ceil((maxOf(values) || 1) * 1.15);
  const groupW = innerW / categories.length;
  const barW = groupW * 0.5;
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: "100%" });

  for (let i = 0; i <= 4; i++) {
    const yPx = pad.t + (innerH / 4) * i;
    const yVal = Math.round((yMax / 4) * (4 - i) * 10) / 10;
    svg.appendChild(svgEl("line", { x1: pad.l, x2: w - pad.r, y1: yPx, y2: yPx, stroke: TFColors.borderSoft }));
    const t = svgEl("text", { x: pad.l - 8, y: yPx + 3, "text-anchor": "end", "font-family": "JetBrains Mono", "font-size": "10", fill: TFColors.muted });
    t.textContent = yVal;
    svg.appendChild(t);
  }

  categories.forEach((cat, i) => {
    const barX = pad.l + i * groupW + (groupW - barW) / 2;
    const v = values[i];
    const barH = (v / yMax) * innerH;
    svg.appendChild(svgEl("rect", { x: barX, y: pad.t + innerH - barH, width: barW, height: barH, fill: color, rx: 3 }));
    const valTxt = svgEl("text", { x: barX + barW / 2, y: pad.t + innerH - barH - 6, "text-anchor": "middle", "font-family": "JetBrains Mono", "font-size": "10", fill: TFColors.text });
    valTxt.textContent = v + suffix;
    svg.appendChild(valTxt);
    const t = svgEl("text", { x: barX + barW / 2, y: h - 18, "text-anchor": "middle", "font-family": "Pretendard Variable", "font-size": "11", fill: TFColors.text });
    t.textContent = cat;
    svg.appendChild(t);
  });

  container.innerHTML = "";
  container.appendChild(svg);
}
