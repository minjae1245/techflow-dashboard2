/* ============================================================
   대한민국 시도 지도 데이터
   - 행정구역 코드 / 단순화된 polygon points / 라벨 위치
   - viewBox: 0 0 460 600
   ============================================================ */

const KOREA_REGIONS = [
  // 경기도 (서울/인천 둘러쌈)
  { code: "41", name: "경기도", short: "경기",
    points: "140,100 240,90 248,135 252,180 240,210 215,215 155,215 130,200 130,140",
    label: { x: 175, y: 124 }
  },

  // 서울특별시 (경기 가운데 위쪽)
  { code: "11", name: "서울특별시", short: "서울",
    points: "200,148 234,144 236,176 202,180",
    label: { x: 218, y: 165 }
  },

  // 인천광역시 (서울 서쪽)
  { code: "28", name: "인천광역시", short: "인천",
    points: "155,150 198,152 200,200 165,205 150,180",
    label: { x: 175, y: 180 }
  },

  // 강원특별자치도 (동북부, 가로로 긴)
  { code: "42", name: "강원특별자치도", short: "강원",
    points: "246,82 380,72 405,90 410,160 395,190 320,195 250,188",
    label: { x: 330, y: 134 }
  },

  // 충청북도 (중부 내륙)
  { code: "43", name: "충청북도", short: "충북",
    points: "245,195 308,188 315,270 250,278 245,235",
    label: { x: 280, y: 235 }
  },

  // 충청남도 (서쪽, 서해 쪽)
  { code: "44", name: "충청남도", short: "충남",
    points: "132,222 215,218 240,225 235,290 160,295 130,285",
    label: { x: 178, y: 260 }
  },

  // 세종특별자치시 (작은 영역, 충남/충북 경계)
  { code: "36", name: "세종특별자치시", short: "세종",
    points: "217,240 238,238 240,263 217,265",
    label: { x: 228, y: 253 }
  },

  // 대전광역시 (충남 동쪽 아래)
  { code: "30", name: "대전광역시", short: "대전",
    points: "215,268 248,268 248,295 215,295",
    label: { x: 232, y: 283 }
  },

  // 경상북도 (동부, 큰 영역)
  { code: "47", name: "경상북도", short: "경북",
    points: "315,195 405,193 410,275 405,320 350,330 320,328 312,275",
    label: { x: 365, y: 255 }
  },

  // 대구광역시 (경북 안)
  { code: "27", name: "대구광역시", short: "대구",
    points: "318,285 354,283 354,318 318,318",
    label: { x: 336, y: 304 }
  },

  // 전북특별자치도 (서남부 상단)
  { code: "45", name: "전북특별자치도", short: "전북",
    points: "158,298 263,290 275,330 270,375 165,378 150,330",
    label: { x: 210, y: 338 }
  },

  // 전라남도 (서남부 끝)
  { code: "46", name: "전라남도", short: "전남",
    points: "135,380 268,378 280,420 275,475 240,495 160,490 130,460",
    label: { x: 195, y: 440 }
  },

  // 광주광역시 (전남 안)
  { code: "29", name: "광주광역시", short: "광주",
    points: "195,408 232,406 234,438 195,440",
    label: { x: 214, y: 425 }
  },

  // 경상남도 (남부 동쪽)
  { code: "48", name: "경상남도", short: "경남",
    points: "278,332 388,328 395,395 385,440 320,445 270,440 268,395",
    label: { x: 330, y: 388 }
  },

  // 부산광역시 (남부 동쪽 끝)
  { code: "26", name: "부산광역시", short: "부산",
    points: "352,420 390,418 395,455 360,458",
    label: { x: 372, y: 441 }
  },

  // 울산광역시 (부산 위)
  { code: "31", name: "울산광역시", short: "울산",
    points: "382,378 410,375 410,415 388,418",
    label: { x: 396, y: 398 }
  },

  // 제주특별자치도 (남쪽 섬)
  { code: "50", name: "제주특별자치도", short: "제주",
    points: "138,530 200,525 215,545 210,575 150,580 125,555",
    label: { x: 170, y: 555 }
  }
];

/* ---------- 한국 지도 그리기 함수 ---------- */
function drawKoreaMap(container, regions, options = {}) {
  if (!container) return;
  const {
    mode = "revenue",       // revenue | branches | employees | growth
    onClick,
    onHover,
    selected
  } = options;

  // 최대값 (색상 강도)
  const valGetter = (r) => {
    const region = regions.find(x => x.code === r.code);
    if (!region) return 0;
    return region[mode] || 0;
  };
  const allVals = KOREA_REGIONS.map(r => valGetter(r));
  const maxV = Math.max(...allVals, 1);
  const minV = Math.min(...allVals);

  // 색상 계산
  function colorFor(v) {
    const t = (v - minV) / (maxV - minV || 1);
    // 차분한 블루 그라데이션 (accentSoft → primary)
    // 시작: #EAF0F7 (234, 240, 247) → 끝: #1E3A5F (30, 58, 95)
    const r = Math.round(234 + (30 - 234) * t);
    const g = Math.round(240 + (58 - 240) * t);
    const b = Math.round(247 + (95 - 247) * t);
    return `rgb(${r}, ${g}, ${b})`;
  }

  function textColorFor(v) {
    const t = (v - minV) / (maxV - minV || 1);
    return t > 0.5 ? "#FFFFFF" : "#1F2937";
  }

  container.innerHTML = "";
  const svg = svgEl("svg", { viewBox: "0 0 460 620", preserveAspectRatio: "xMidYMid meet" });
  svg.setAttribute("aria-label", "대한민국 지도");

  // 배경 (남해 일러스트레이션)
  const bg = svgEl("rect", { x: 0, y: 0, width: 460, height: 620, fill: "#F6F7F9" });
  svg.appendChild(bg);

  // 제주 - 본토 구분선 (점선)
  const divider = svgEl("line", { x1: 50, y1: 510, x2: 410, y2: 510, stroke: "#D1D5DB", "stroke-width": "1", "stroke-dasharray": "3,4" });
  svg.appendChild(divider);

  // 각 시도
  KOREA_REGIONS.forEach(r => {
    const v = valGetter(r);
    const isSelected = selected === r.code;

    const poly = svgEl("polygon", {
      points: r.points,
      fill: colorFor(v),
      class: "region-path" + (isSelected ? " selected" : ""),
      "data-code": r.code
    });
    poly.style.cursor = "pointer";

    if (onClick) {
      poly.addEventListener("click", () => onClick(r));
    }
    if (onHover) {
      poly.addEventListener("mouseenter", (e) => onHover(r, e, true));
      poly.addEventListener("mouseleave", (e) => onHover(r, e, false));
      poly.addEventListener("mousemove", (e) => onHover(r, e, true, true));
    }

    svg.appendChild(poly);
  });

  // 라벨 (별도 레이어로 위에)
  KOREA_REGIONS.forEach(r => {
    const v = valGetter(r);
    const lbl = svgEl("text", {
      x: r.label.x,
      y: r.label.y,
      class: "region-label",
      fill: textColorFor(v)
    });
    lbl.textContent = r.short;
    svg.appendChild(lbl);
  });

  container.appendChild(svg);
}
