/* ============================================================
   페이지 렌더러 + 인터랙션 핸들러
   - 상태 변경 시 자동 재렌더링 (구독)
   - 모든 CRUD가 즉시 화면에 반영
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  applyCommonChrome();
  setupCommonHandlers();

  const page = document.body.dataset.page;
  const renderers = {
    dashboard: renderDashboard,
    sales: renderSales,
    projects: renderProjects,
    team: renderTeam,
    tasks: renderTasks,
    regions: renderRegions
  };

  const renderer = renderers[page];
  if (renderer) {
    renderer();
    // 상태가 바뀌면 자동 재렌더링 (실시간 반영)
    TFState.subscribe(() => renderer());
  }

  // 윈도우 리사이즈 시 차트 재그리기
  let rsT;
  window.addEventListener("resize", () => {
    clearTimeout(rsT);
    rsT = setTimeout(() => { if (renderer) renderer(); }, 180);
  });
});

function q(sel)  { return document.querySelector(sel); }
function qa(sel) { return document.querySelectorAll(sel); }

/* ============== 공통 처리 ============== */
function applyCommonChrome() {
  const s = TFState.get();
  const co = s.company;
  if (q("[data-co-name]"))     q("[data-co-name]").textContent = co.name;
  if (q("[data-co-division]")) q("[data-co-division]").textContent = co.division;
  if (q("[data-co-period]"))   q("[data-co-period]").textContent = co.period;
  if (q("[data-user-name]"))   q("[data-user-name]").textContent = co.user.name;
  if (q("[data-user-role]"))   q("[data-user-role]").textContent = co.user.role;
  if (q("[data-user-initials]")) q("[data-user-initials]").textContent = co.user.initials;
}

function setupCommonHandlers() {
  // 탭 (시각용 토글)
  document.body.addEventListener("click", (e) => {
    const tab = e.target.closest(".tab");
    if (tab && tab.parentElement.classList.contains("tabs")) {
      tab.parentElement.querySelectorAll(".tab").forEach(t => t.classList.remove("is-active"));
      tab.classList.add("is-active");
    }
  });

  // 리셋 버튼
  document.body.addEventListener("click", (e) => {
    if (e.target.closest("[data-action='reset-data']")) {
      TFUI.confirm({
        title: "데이터 초기화",
        message: "모든 변경 사항을 지우고 기본 데이터로 되돌립니다. 계속하시겠습니까?",
        primaryLabel: "초기화",
        onConfirm: () => {
          TFState.reset();
          TFUI.toast("데이터가 초기화되었습니다", "info");
        }
      });
    }
  });
}

/* ====================================================
   1. 대시보드 (index.html)
   ==================================================== */
function renderDashboard() {
  const s = TFState.get();

  // KPI
  renderKpiStrip(s);

  // 매출 추이
  const rev = q("#chart-revenue");
  if (rev) {
    drawLineChart(rev, {
      months: s.revenue.months,
      series: [
        { name: "실적", data: s.revenue.actual, color: TFColors.primary, style: "area" },
        { name: "예측", data: s.revenue.forecast, color: TFColors.accent, style: "dashed" },
        { name: "목표", data: s.revenue.target, color: TFColors.muted, style: "dashed" }
      ]
    });
  }

  // 매출 구성
  const seg = q("#chart-segments");
  if (seg) {
    drawHBars(seg, s.segments.labels, s.segments.values,
      [TFColors.primary, TFColors.accent, TFColors.info, TFColors.success, TFColors.warning]);
  }

  // 파이프라인
  renderFunnel(s);

  // 활동 피드
  renderActivity(s);

  // 딜 테이블
  renderDealsTable(s, "#deals");

  // 상단 액션
  bindBtn("[data-action='add-report']", () => openReportModal());
  bindBtn("[data-action='add-deal']", () => openDealModal());
}

function renderKpiStrip(s) {
  const host = q("#kpi-strip");
  if (!host) return;
  host.innerHTML = s.kpis.map((k, i) => `
    <div class="kpi">
      <div class="kpi-label">${k.label}<span class="num">0${i + 1}</span></div>
      <div class="kpi-value">${formatNumber(k.value)}<span class="unit">${k.unit}</span></div>
      <div class="delta ${k.direction}">${k.delta}</div>
      <div class="kpi-spark" id="spark-${i}"></div>
    </div>
  `).join("");
  s.kpis.forEach((k, i) => {
    const color = i === 3 ? TFColors.danger : TFColors.accent;
    drawSparkline(q("#spark-" + i), k.spark, color);
  });
}

function renderFunnel(s) {
  const fn = q("#funnel");
  if (!fn) return;
  const max = Math.max(...s.pipeline.map(p => p.count));
  fn.innerHTML = s.pipeline.map((p, i) => {
    const pct = (p.count / max) * 100;
    return `
      <div class="funnel-stage">
        <div class="funnel-name">${p.stage}</div>
        <div class="funnel-bar-wrap"><div class="funnel-bar s${i + 1}" style="width:${pct}%;"></div></div>
        <div class="funnel-count">${p.count}<span class="text-muted" style="font-size:10.5px; margin-left:3px;">건</span></div>
        <div class="funnel-amt">${p.amount}</div>
      </div>`;
  }).join("");
}

function renderActivity(s) {
  const af = q("#activity");
  if (!af) return;
  if (s.activity.length === 0) {
    af.innerHTML = `<div class="empty">활동 내역이 없습니다</div>`;
    return;
  }
  af.innerHTML = s.activity.map(a => `
    <div class="feed-item">
      <div class="feed-time">${a.time}</div>
      <div class="feed-text"><span class="who">${a.who}</span> ${a.text}</div>
      <div class="feed-meta">${a.meta}</div>
    </div>
  `).join("");
}

function renderDealsTable(s, sel) {
  const tbody = document.querySelector(sel + " tbody");
  if (!tbody) return;
  if (s.deals.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8"><div class="empty">등록된 영업기회가 없습니다</div></td></tr>`;
    return;
  }
  tbody.innerHTML = s.deals.map(d => `
    <tr>
      <td class="mono">${d.id}</td>
      <td><strong>${d.account}</strong></td>
      <td>${d.owner}</td>
      <td class="mono">${d.value}백만원</td>
      <td><span class="tag ${d.stageClass}">${d.stage}</span></td>
      <td>
        <div style="display:flex;align-items:center;gap:8px;min-width:130px;">
          <div class="bar-track" style="flex:1;">
            <div class="bar-fill ${d.prob >= 70 ? 'success' : d.prob >= 40 ? 'warning' : 'danger'}" style="width:${d.prob}%;"></div>
          </div>
          <span class="mono text-muted" style="font-size:11px;">${d.prob}%</span>
        </div>
      </td>
      <td class="mono text-muted">${d.close}</td>
      <td>
        <div class="actions">
          <button class="icon-btn" title="단계 변경" data-deal-action="stage" data-id="${d.id}">⇆</button>
          <button class="icon-btn danger" title="삭제" data-deal-action="del" data-id="${d.id}">×</button>
        </div>
      </td>
    </tr>
  `).join("");

  // 딜 행 액션 바인딩
  tbody.querySelectorAll("[data-deal-action]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const action = btn.dataset.dealAction;
      if (action === "del") {
        TFUI.confirm({
          title: "영업기회 삭제",
          message: `<strong>${id}</strong> 영업기회를 정말 삭제하시겠습니까?`,
          onConfirm: () => {
            TFState.removeDeal(id);
            TFState.logActivity(`영업기회 <strong>${id}</strong> 삭제`, "영업 · 삭제");
            TFUI.toast("영업기회가 삭제되었습니다", "danger");
          }
        });
      } else if (action === "stage") {
        openStageChangeModal(id);
      }
    });
  });
}

/* ====================================================
   2. 영업 (sales.html)
   ==================================================== */
function renderSales() {
  const s = TFState.get();

  const rev = q("#chart-revenue");
  if (rev) {
    drawLineChart(rev, {
      months: s.revenue.months,
      series: [
        { name: "실적", data: s.revenue.actual, color: TFColors.primary, style: "area" },
        { name: "목표", data: s.revenue.target, color: TFColors.accent, style: "dashed" }
      ]
    });
  }

  const perf = q("#chart-performance");
  if (perf) {
    drawGroupedBars(perf,
      s.team.map(m => m.name),
      s.team.map(m => Math.round((m.closed / 350) * 100)), // 쿼터 달성률 추정
      s.team.map(m => m.load + Math.round(m.deals * 10)),  // 파이프라인 커버리지 추정
      "달성률 (%)",
      "커버리지 (%)"
    );
  }

  const cyc = q("#chart-cycle");
  if (cyc) {
    drawGroupedBars(cyc, s.cycle.stages, s.cycle.current, s.cycle.target, "현재 (일)", "목표 (일)");
  }

  const seg = q("#chart-segments");
  if (seg) {
    drawDonut(seg, s.segments.labels, s.segments.values,
      [TFColors.primary, TFColors.accent, TFColors.info, TFColors.success, TFColors.warning],
      "비율(%)");
  }

  renderFunnel(s);
  renderDealsTable(s, "#deals");

  bindBtn("[data-action='add-deal']", () => openDealModal());
}

/* ====================================================
   3. 프로젝트 (projects.html)
   ==================================================== */
function renderProjects() {
  const s = TFState.get();

  const pf = q("#chart-portfolio");
  if (pf) {
    drawDonut(pf, s.portfolio.labels, s.portfolio.values,
      [TFColors.success, TFColors.warning, TFColors.danger, TFColors.primary, TFColors.accent],
      "프로젝트");
  }

  // 프로젝트 테이블
  const tbody = q("#proj-table tbody");
  if (tbody) {
    if (s.projects.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="empty">등록된 프로젝트가 없습니다</div></td></tr>`;
    } else {
      tbody.innerHTML = s.projects.map(p => {
        const fillCls = p.progress >= 90 ? "success" : p.progress >= 50 ? "" : p.progress >= 30 ? "warning" : "danger";
        return `
          <tr>
            <td class="mono">${p.code}</td>
            <td><strong>${p.name}</strong><br><span class="text-muted" style="font-size:11.5px;">${p.client}</span></td>
            <td>${p.manager}</td>
            <td>
              <div style="display:flex;align-items:center;gap:6px;min-width:160px;">
                <button class="icon-btn" data-prj-action="dec" data-code="${p.code}" title="-10%">−</button>
                <div class="bar-track" style="flex:1;"><div class="bar-fill ${fillCls}" style="width:${p.progress}%;"></div></div>
                <button class="icon-btn" data-prj-action="inc" data-code="${p.code}" title="+10%">+</button>
                <span class="mono" style="font-size:11px; min-width:32px; text-align:right;">${p.progress}%</span>
              </div>
            </td>
            <td><span class="tag ${p.statusClass}">${p.status}</span></td>
            <td class="mono text-muted">${p.due}</td>
            <td><span class="tag ${p.riskClass}">${p.risk}</span></td>
            <td>
              <div class="actions">
                <button class="icon-btn danger" title="삭제" data-prj-action="del" data-code="${p.code}">×</button>
              </div>
            </td>
          </tr>`;
      }).join("");
    }

    // 프로젝트 액션 바인딩
    tbody.querySelectorAll("[data-prj-action]").forEach(btn => {
      btn.addEventListener("click", () => {
        const code = btn.dataset.code;
        const action = btn.dataset.prjAction;
        const p = s.projects.find(x => x.code === code);
        if (!p) return;

        if (action === "inc") {
          TFState.updateProjectProgress(code, p.progress + 10);
          TFUI.toast(`${code} 진행률 +10% 반영`, "success");
        } else if (action === "dec") {
          TFState.updateProjectProgress(code, p.progress - 10);
          TFUI.toast(`${code} 진행률 -10% 반영`, "info");
        } else if (action === "del") {
          TFUI.confirm({
            title: "프로젝트 삭제",
            message: `<strong>${code}</strong> 프로젝트를 정말 삭제하시겠습니까?`,
            onConfirm: () => {
              TFState.removeProject(code);
              TFState.logActivity(`프로젝트 <strong>${code}</strong> 삭제`, "프로젝트 · 삭제");
              TFUI.toast("프로젝트가 삭제되었습니다", "danger");
            }
          });
        }
      });
    });
  }

  // 캘린더
  renderCalendar(s);

  bindBtn("[data-action='add-project']", () => openProjectModal());
}

/* ====================================================
   4. 팀 (team.html)
   ==================================================== */
function renderTeam() {
  const s = TFState.get();
  const grid = q("#team-grid");
  if (grid) {
    grid.innerHTML = s.team.map(m => `
      <div class="member">
        <div class="member-head">
          <div class="member-avatar" style="background:${m.color};">${m.initials}</div>
          <div>
            <div class="member-name">${m.name}</div>
            <div class="member-role">${m.role}</div>
          </div>
        </div>
        <div class="workload">
          <div class="workload-label"><span>업무 부하</span><span class="pct">${m.load}%</span></div>
          <div class="bar-track">
            <div class="bar-fill ${m.load >= 85 ? 'danger' : m.load >= 70 ? 'warning' : 'success'}" style="width:${m.load}%;"></div>
          </div>
          <input type="range" min="0" max="100" value="${m.load}" class="workload-range" data-member="${m.id}">
        </div>
        <div class="member-stats">
          <div>
            <div class="stat-label">진행 영업기회</div>
            <div class="stat-val">${m.deals}</div>
          </div>
          <div>
            <div class="stat-label">분기 수주</div>
            <div class="stat-val sm">${m.closed > 0 ? m.closed + "백만원" : "—"}</div>
          </div>
          <div>
            <div class="stat-label">부하율</div>
            <div class="stat-val">${m.load}<span style="font-size:13px; color:var(--muted);">%</span></div>
          </div>
        </div>
      </div>
    `).join("");

    // 슬라이더로 워크로드 즉시 조정
    grid.querySelectorAll(".workload-range").forEach(range => {
      let timeout;
      range.addEventListener("input", (e) => {
        const id = e.target.dataset.member;
        const val = Number(e.target.value);
        // 디바운스: 슬라이드 중에는 빠르게 시각 반영, 손 떼면 저장
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          TFState.updateMemberLoad(id, val);
        }, 80);
      });
    });
  }

  const perf = q("#chart-performance");
  if (perf) {
    drawGroupedBars(perf,
      s.team.map(m => m.name),
      s.team.map(m => Math.round((m.closed / 350) * 100)),
      s.team.map(m => m.load + Math.round(m.deals * 10)),
      "달성률 (%)",
      "커버리지 (%)"
    );
  }
}

/* ====================================================
   5. 태스크 (tasks.html)
   ==================================================== */
function renderTasks() {
  const s = TFState.get();
  const cols = [
    { id: "todo",     title: "할 일",   dotCls: "t-todo" },
    { id: "progress", title: "진행 중", dotCls: "t-progress" },
    { id: "review",   title: "검토",    dotCls: "t-review" },
    { id: "done",     title: "완료",    dotCls: "t-done" }
  ];

  const host = q("#kanban");
  if (host) {
    host.innerHTML = cols.map((col, idx) => {
      const items = s.tasks[col.id] || [];
      return `
        <div class="kanban-col">
          <div class="kanban-head">
            <div class="kanban-title"><span class="dot ${col.dotCls}"></span>${col.title}</div>
            <div class="kanban-count">${items.length}</div>
          </div>
          <div class="kanban-list">
            ${items.length === 0 ? `<div class="empty" style="padding:12px;">태스크가 없습니다</div>` : items.map(t => `
              <div class="task" data-task-id="${t.id}" data-col="${col.id}">
                <div class="task-prio ${t.prio}">${t.prio === 'high' ? '높음' : t.prio === 'med' ? '보통' : '낮음'}</div>
                <div class="task-title">${t.title}</div>
                <div class="task-foot">
                  <span>마감 · ${t.due}</span>
                  <span class="assignee">${t.who}</span>
                </div>
                <div class="task-controls">
                  <button data-tk="prev" ${idx === 0 ? "disabled" : ""}>← 이전</button>
                  <button data-tk="del">삭제</button>
                  <button data-tk="next" ${idx === cols.length - 1 ? "disabled" : ""}>다음 →</button>
                </div>
              </div>
            `).join("")}
          </div>
          <button class="btn-add-task" data-action="add-task" data-col="${col.id}">+ 태스크 추가</button>
        </div>
      `;
    }).join("");

    // 태스크 컨트롤 (이동/삭제)
    host.querySelectorAll(".task-controls button").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const taskEl = e.target.closest(".task");
        const id = taskEl.dataset.taskId;
        const fromCol = taskEl.dataset.col;
        const action = btn.dataset.tk;
        const colOrder = ["todo", "progress", "review", "done"];
        const curIdx = colOrder.indexOf(fromCol);

        if (action === "next" && curIdx < 3) {
          TFState.moveTask(id, fromCol, colOrder[curIdx + 1]);
          TFUI.toast("태스크 이동 완료", "info", 1400);
        } else if (action === "prev" && curIdx > 0) {
          TFState.moveTask(id, fromCol, colOrder[curIdx - 1]);
          TFUI.toast("태스크 이동 완료", "info", 1400);
        } else if (action === "del") {
          TFState.removeTask(id, fromCol);
          TFUI.toast("태스크 삭제됨", "danger", 1400);
        }
      });
    });

    // 추가 버튼
    host.querySelectorAll("[data-action='add-task']").forEach(btn => {
      btn.addEventListener("click", () => openTaskModal(btn.dataset.col));
    });
  }

  renderCalendar(s);

  bindBtn("[data-action='add-task-top']", () => openTaskModal("todo"));
}

function renderCalendar(s) {
  const cal = q("#calendar");
  if (!cal) return;
  const headers = ["월", "화", "수", "목", "금", "토", "일"];
  let html = headers.map(h => `<div class="cal-h">${h}</div>`).join("");
  html += s.calendar.days.map(d => {
    const cls = (d.muted ? "muted " : "") + (d.today ? "today" : "");
    const events = (d.events || []).map(e => `<span class="event ${e.c || ''}">${e.t}</span>`).join("");
    return `<div class="cal-d ${cls}">${d.d}${events}</div>`;
  }).join("");
  cal.innerHTML = html;
}

/* ====================================================
   6. 지역 (regions.html) - 한국 지도
   ==================================================== */
let currentRegionMode = "revenue";
let currentRegionCode = "11"; // 기본 서울

function renderRegions() {
  const s = TFState.get();

  // 표시 모드 탭
  const modeTabs = q("#map-mode-tabs");
  if (modeTabs) {
    modeTabs.querySelectorAll(".tab").forEach(tab => {
      tab.classList.toggle("is-active", tab.dataset.mode === currentRegionMode);
    });
  }

  // 지도 렌더링
  const mapEl = q("#korea-map");
  if (mapEl) {
    const tooltip = ensureMapTooltip();
    drawKoreaMap(mapEl, s.regions, {
      mode: currentRegionMode,
      selected: currentRegionCode,
      onClick: (r) => {
        currentRegionCode = r.code;
        renderRegions();
      },
      onHover: (r, ev, show) => {
        const region = s.regions.find(x => x.code === r.code);
        if (!region || !tooltip) return;
        if (show) {
          const val = formatRegionValue(region, currentRegionMode);
          tooltip.innerHTML = `<div class="t">${region.short}</div><div class="v">${val}</div>`;
          tooltip.classList.add("show");
          const wrap = mapEl.getBoundingClientRect();
          tooltip.style.left = (ev.clientX - wrap.left) + "px";
          tooltip.style.top  = (ev.clientY - wrap.top) + "px";
        } else {
          tooltip.classList.remove("show");
        }
      }
    });
  }

  // 모드 변경 핸들러
  if (modeTabs && !modeTabs.dataset.bound) {
    modeTabs.dataset.bound = "1";
    modeTabs.addEventListener("click", (e) => {
      const t = e.target.closest("[data-mode]");
      if (!t) return;
      currentRegionMode = t.dataset.mode;
      renderRegions();
    });
  }

  // 상세 패널
  renderRegionDetail(s);

  // 전체 요약 KPI
  const total = s.regions.reduce((acc, r) => ({
    revenue: acc.revenue + r.revenue,
    branches: acc.branches + r.branches,
    employees: acc.employees + r.employees,
    avgGrowth: acc.avgGrowth + r.growth
  }), { revenue: 0, branches: 0, employees: 0, avgGrowth: 0 });

  if (q("#total-revenue"))   q("#total-revenue").textContent   = total.revenue;
  if (q("#total-branches"))  q("#total-branches").textContent  = total.branches;
  if (q("#total-employees")) q("#total-employees").textContent = total.employees;
  if (q("#avg-growth"))      q("#avg-growth").textContent      = (total.avgGrowth / s.regions.length).toFixed(1);
}

function ensureMapTooltip() {
  const wrap = q(".map-svg-wrap");
  if (!wrap) return null;
  let tip = wrap.querySelector(".region-tooltip");
  if (!tip) {
    tip = document.createElement("div");
    tip.className = "region-tooltip";
    wrap.appendChild(tip);
  }
  return tip;
}

function formatRegionValue(r, mode) {
  if (mode === "revenue")   return `매출 ${r.revenue}억원`;
  if (mode === "branches")  return `지점 ${r.branches}개`;
  if (mode === "employees") return `직원 ${r.employees}명`;
  if (mode === "growth")    return `성장률 ${r.growth.toFixed(1)}%`;
  return "";
}

function renderRegionDetail(s) {
  const host = q("#region-detail");
  if (!host) return;
  const r = s.regions.find(x => x.code === currentRegionCode);
  if (!r) return;

  host.innerHTML = `
    <div class="region-header">
      <div class="h-name">${r.name}</div>
      <div class="h-sub">행정구역 코드 ${r.code}</div>
    </div>

    <div class="region-kpi-grid">
      <div class="region-kpi"><div class="l">분기 매출</div><div class="v">${r.revenue}<span class="unit">억원</span></div></div>
      <div class="region-kpi"><div class="l">지점 수</div><div class="v">${r.branches}<span class="unit">개</span></div></div>
      <div class="region-kpi"><div class="l">직원 수</div><div class="v">${r.employees}<span class="unit">명</span></div></div>
      <div class="region-kpi"><div class="l">전년 대비 성장</div><div class="v" style="color:${r.growth >= 10 ? 'var(--success)' : r.growth >= 5 ? 'var(--accent)' : 'var(--warning)'}">+${r.growth.toFixed(1)}<span class="unit">%</span></div></div>
    </div>

    <div class="card" style="padding:14px 16px;">
      <div class="card-head" style="margin-bottom:10px; padding-bottom:8px;">
        <div>
          <div class="card-title" style="font-size:14px;">지점 목록</div>
          <div class="card-meta">${r.branchList.length}개 지점/사무소</div>
        </div>
        <button class="btn btn-sm" data-action="add-branch" data-code="${r.code}">+ 지점 추가</button>
      </div>
      <div class="branch-list">
        ${r.branchList.length === 0 ? `<div class="empty">등록된 지점이 없습니다</div>` :
          r.branchList.map(b => `
            <div class="branch-item">
              <div>
                <div class="b-name">${b.name}</div>
                <div class="b-meta">${b.meta}</div>
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                <div class="b-val">${b.value}</div>
                <button class="icon-btn danger" title="삭제" data-action="del-branch" data-code="${r.code}" data-name="${b.name}">×</button>
              </div>
            </div>
          `).join("")}
      </div>
    </div>
  `;

  // 지점 추가 버튼
  host.querySelectorAll("[data-action='add-branch']").forEach(btn => {
    btn.addEventListener("click", () => openBranchModal(btn.dataset.code));
  });

  // 지점 삭제 버튼
  host.querySelectorAll("[data-action='del-branch']").forEach(btn => {
    btn.addEventListener("click", () => {
      const code = btn.dataset.code;
      const name = btn.dataset.name;
      TFUI.confirm({
        title: "지점 삭제",
        message: `<strong>${name}</strong> 지점을 정말 삭제하시겠습니까?`,
        onConfirm: () => {
          TFState.removeBranch(code, name);
          TFState.logActivity(`<strong>${name}</strong> 지점 폐쇄`, "지역 · 삭제");
          TFUI.toast("지점이 삭제되었습니다", "danger");
        }
      });
    });
  });
}

/* ============== 모달 정의 ============== */
function openDealModal() {
  const form = TFUI.buildForm([
    { name: "account",  label: "고객사",     type: "text", placeholder: "예) 한성은행" },
    { row: [
      { name: "owner", label: "담당자",     type: "select", options: TFState.get().team.map(m => m.name) },
      { name: "value", label: "예상 금액(백만원)", type: "number", value: 50, min: 0 }
    ]},
    { row: [
      { name: "stage", label: "단계",       type: "select", options: ["리드", "검증", "제안", "협상", "수주"], value: "리드" },
      { name: "prob",  label: "성공 확률(%)", type: "number", value: 20, min: 0, max: 100 }
    ]},
    { name: "close",    label: "예상 마감일", type: "text", placeholder: "예) 07.31" }
  ]);

  TFUI.openModal({
    title: "새 영업기회 등록",
    body: form,
    primaryLabel: "등록",
    onSubmit: (bodyEl) => {
      const data = TFUI.readForm(bodyEl);
      if (!data.account) { TFUI.toast("고객사를 입력해 주세요", "warning"); return false; }
      TFState.addDeal(data);
      TFState.logActivity(`<strong>${data.account}</strong> 영업기회 등록 (${data.value}백만원)`, "영업 · 등록");
      TFUI.toast(`${data.account} 영업기회 등록 완료`, "success");
    }
  });
}

function openStageChangeModal(id) {
  const deal = TFState.get().deals.find(d => d.id === id);
  if (!deal) return;
  const form = TFUI.buildForm([
    { name: "stage", label: `단계 변경 (${deal.account} · ${id})`, type: "select",
      options: ["리드", "검증", "제안", "협상", "수주", "실주"], value: deal.stage }
  ]);
  TFUI.openModal({
    title: "단계 변경",
    body: form,
    primaryLabel: "변경",
    onSubmit: (bodyEl) => {
      const data = TFUI.readForm(bodyEl);
      TFState.updateDealStage(id, data.stage);
      TFState.logActivity(`<strong>${deal.account}</strong> 단계 → <em>${data.stage}</em>`, "영업 · 변경");
      TFUI.toast(`단계가 ${data.stage}(으)로 변경되었습니다`, "success");
    }
  });
}

function openProjectModal() {
  const form = TFUI.buildForm([
    { name: "name",     label: "프로젝트명", type: "text", placeholder: "예) Atlas 마이그레이션" },
    { row: [
      { name: "client",  label: "고객사",   type: "text" },
      { name: "manager", label: "PM",       type: "select", options: TFState.get().team.map(m => m.name) }
    ]},
    { row: [
      { name: "status", label: "상태", type: "select", options: ["기획", "정상", "위험", "지연", "납품"], value: "기획" },
      { name: "risk",   label: "리스크", type: "select", options: ["낮음", "중간", "높음"], value: "낮음" }
    ]},
    { row: [
      { name: "progress", label: "진행률(%)", type: "number", value: 0, min: 0, max: 100 },
      { name: "due",      label: "납기일",     type: "text", placeholder: "2026-12-31" }
    ]}
  ]);

  TFUI.openModal({
    title: "새 프로젝트 등록",
    body: form,
    primaryLabel: "등록",
    onSubmit: (bodyEl) => {
      const data = TFUI.readForm(bodyEl);
      if (!data.name) { TFUI.toast("프로젝트명을 입력해 주세요", "warning"); return false; }
      TFState.addProject(data);
      TFState.logActivity(`프로젝트 <strong>${data.name}</strong> 신규 등록`, "프로젝트 · 등록");
      TFUI.toast(`${data.name} 프로젝트가 등록되었습니다`, "success");
    }
  });
}

function openTaskModal(col = "todo") {
  const team = TFState.get().team;
  const form = TFUI.buildForm([
    { name: "title", label: "태스크 제목", type: "text", placeholder: "예) 견적서 초안 검토" },
    { row: [
      { name: "prio",   label: "우선순위", type: "select", options: [{value:"high",label:"높음"},{value:"med",label:"보통"},{value:"low",label:"낮음"}], value: "med" },
      { name: "column", label: "컬럼", type: "select", options: [
        { value:"todo", label:"할 일" },
        { value:"progress", label:"진행 중" },
        { value:"review", label:"검토" },
        { value:"done", label:"완료" }
      ], value: col }
    ]},
    { row: [
      { name: "who", label: "담당자", type: "select", options: team.map(m => ({ value: m.initials, label: m.name })) },
      { name: "due", label: "마감",   type: "text", placeholder: "예) 05.30" }
    ]}
  ]);

  TFUI.openModal({
    title: "새 태스크 등록",
    body: form,
    primaryLabel: "등록",
    onSubmit: (bodyEl) => {
      const data = TFUI.readForm(bodyEl);
      if (!data.title) { TFUI.toast("태스크 제목을 입력해 주세요", "warning"); return false; }
      TFState.addTask(data);
      TFState.logActivity(`태스크 <strong>${data.title}</strong> 등록`, "태스크 · 등록");
      TFUI.toast("태스크가 등록되었습니다", "success");
    }
  });
}

function openReportModal() {
  const form = TFUI.buildForm([
    { name: "title", label: "보고서 제목", type: "text", placeholder: "예) 주간 영업 동향" },
    { name: "summary", label: "요약", type: "textarea", placeholder: "주요 내용 요약을 적어 주세요" }
  ]);

  TFUI.openModal({
    title: "새 보고서 등록",
    body: form,
    primaryLabel: "발행",
    onSubmit: (bodyEl) => {
      const data = TFUI.readForm(bodyEl);
      if (!data.title) { TFUI.toast("제목을 입력해 주세요", "warning"); return false; }
      TFState.logActivity(`보고서 <strong>${data.title}</strong> 발행`, "리포트 · 발행");
      TFUI.toast("보고서가 발행되었습니다", "success");
    }
  });
}

function openBranchModal(regionCode) {
  const region = TFState.get().regions.find(r => r.code === regionCode);
  const form = TFUI.buildForm([
    { name: "name", label: `${region ? region.short : ""} 지역 신규 지점명`, type: "text", placeholder: "예) 강서지사" },
    { row: [
      { name: "type",      label: "유형",        type: "select", options: ["영업", "지원", "물류", "R&D", "공공"], value: "영업" },
      { name: "employees", label: "직원 수(명)",  type: "number", value: 5, min: 1 }
    ]},
    { name: "revenue", label: "예상 분기 매출(억)", type: "number", value: 10, min: 0 }
  ]);

  TFUI.openModal({
    title: `${region.short} 지역에 지점 추가`,
    body: form,
    primaryLabel: "등록",
    onSubmit: (bodyEl) => {
      const data = TFUI.readForm(bodyEl);
      if (!data.name) { TFUI.toast("지점명을 입력해 주세요", "warning"); return false; }
      TFState.addBranch(regionCode, data);
      TFState.logActivity(`<strong>${data.name}</strong> 지점 신설 (${region.short})`, "지역 · 등록");
      TFUI.toast(`${data.name} 지점이 등록되었습니다`, "success");
    }
  });
}

/* ============== 헬퍼 ============== */
function bindBtn(selector, handler) {
  const btns = qa(selector);
  btns.forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", handler);
  });
}

function formatNumber(n) {
  if (typeof n !== "number") return n;
  if (n >= 1000) return n.toLocaleString("ko-KR");
  return n.toString();
}
