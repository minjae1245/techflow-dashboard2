/* ============================================================
   상태 관리 모듈
   - localStorage 기반 영속화
   - 페이지 간 데이터 자동 공유
   - 변경 시 콜백 호출 (간단한 옵저버)
   ============================================================ */

const STORAGE_KEY = "techflow-dashboard-state-v1";

const TFState = (function () {
  let state = null;
  const listeners = [];

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn("저장된 상태를 불러오지 못했습니다.", e);
    }
    // 처음 실행이거나 저장이 깨졌으면 초기 데이터 복사
    return JSON.parse(JSON.stringify(TF_INITIAL));
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("상태 저장 실패", e);
    }
  }

  function notify() {
    listeners.forEach(fn => { try { fn(state); } catch (e) { console.error(e); } });
  }

  /* ---------- API ---------- */
  function get() {
    if (!state) state = load();
    return state;
  }

  function subscribe(fn) {
    listeners.push(fn);
    return () => {
      const i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  function reset() {
    state = JSON.parse(JSON.stringify(TF_INITIAL));
    persist();
    notify();
  }

  function update(mutator) {
    if (!state) state = load();
    mutator(state);
    persist();
    notify();
  }

  /* ---------- 도메인 액션 ---------- */
  // 영업 기회 (딜)
  function addDeal(payload) {
    update(s => {
      const id = "TF-" + (s.counters.deal++);
      s.deals.unshift({
        id,
        account: payload.account || "신규 고객",
        owner: payload.owner || s.company.user.name,
        value: Number(payload.value) || 0,
        stage: payload.stage || "리드",
        stageClass: stageClassFor(payload.stage),
        prob: Number(payload.prob) || 20,
        close: payload.close || "—"
      });
      // 파이프라인 카운트 동기화
      recomputePipeline(s);
    });
  }

  function removeDeal(id) {
    update(s => {
      s.deals = s.deals.filter(d => d.id !== id);
      recomputePipeline(s);
    });
  }

  function updateDealStage(id, newStage) {
    update(s => {
      const d = s.deals.find(x => x.id === id);
      if (d) {
        d.stage = newStage;
        d.stageClass = stageClassFor(newStage);
        if (newStage === "수주") d.prob = 100;
        if (newStage === "실주") d.prob = 0;
        recomputePipeline(s);
      }
    });
  }

  function stageClassFor(stage) {
    return ({
      "리드": "gray",
      "검증": "navy",
      "제안": "blue",
      "협상": "amber",
      "수주": "green",
      "실주": "red"
    })[stage] || "gray";
  }

  function recomputePipeline(s) {
    // 5단계 파이프라인 count 재산정 (실제 deals 기준 + 기본 리드/검증 합산)
    const counts = { 리드: 0, 검증: 0, 제안: 0, 협상: 0, 수주: 0 };
    s.deals.forEach(d => {
      if (counts[d.stage] !== undefined) counts[d.stage]++;
    });
    // 파이프라인 base count는 그대로 두고, 변동만 반영
    const baseLead = 184, baseQual = 96, baseProp = 47, baseNeg = 19, baseWon = 11;
    // 가상 시뮬레이션: 신규 추가만큼 카운트가 늘어남
    const initialCounts = { 리드: 0, 검증: 0, 제안: 0, 협상: 0, 수주: 0 };
    TF_INITIAL.deals.forEach(d => { if (initialCounts[d.stage] !== undefined) initialCounts[d.stage]++; });

    s.pipeline = [
      { stage: "리드 확보", key: "lead", count: baseLead + (counts.리드 - initialCounts.리드), amount: "24억" },
      { stage: "검증 단계", key: "qual", count: baseQual + (counts.검증 - initialCounts.검증), amount: "16억" },
      { stage: "제안 진행", key: "prop", count: baseProp + (counts.제안 - initialCounts.제안), amount: "9.2억" },
      { stage: "협상 단계", key: "neg",  count: baseNeg  + (counts.협상 - initialCounts.협상), amount: "4.1억" },
      { stage: "수주 완료", key: "won",  count: baseWon  + (counts.수주 - initialCounts.수주), amount: "2.9억" }
    ];
  }

  // 프로젝트
  function addProject(payload) {
    update(s => {
      const code = "PRJ-" + (s.counters.project++);
      s.projects.unshift({
        code,
        name: payload.name || "신규 프로젝트",
        client: payload.client || "—",
        manager: payload.manager || s.company.user.name,
        progress: Number(payload.progress) || 0,
        status: payload.status || "기획",
        statusClass: projectStatusClass(payload.status),
        due: payload.due || "—",
        risk: payload.risk || "낮음",
        riskClass: payload.risk === "높음" ? "red" : payload.risk === "중간" ? "amber" : "gray"
      });
      recomputePortfolio(s);
    });
  }

  function removeProject(code) {
    update(s => {
      s.projects = s.projects.filter(p => p.code !== code);
      recomputePortfolio(s);
    });
  }

  function updateProjectProgress(code, progress) {
    update(s => {
      const p = s.projects.find(x => x.code === code);
      if (p) {
        p.progress = Math.max(0, Math.min(100, Number(progress)));
        if (p.progress >= 95) { p.status = "납품"; p.statusClass = "navy"; }
        recomputePortfolio(s);
      }
    });
  }

  function projectStatusClass(status) {
    return ({ "정상": "green", "위험": "amber", "지연": "red", "납품": "navy", "기획": "blue" })[status] || "gray";
  }

  function recomputePortfolio(s) {
    const counts = { "정상": 0, "위험": 0, "지연": 0, "납품": 0, "기획": 0 };
    s.projects.forEach(p => { if (counts[p.status] !== undefined) counts[p.status]++; });
    // 활성 프로젝트는 보이는 것 + 기본 데이터(가정)
    // 단순화: 기존 base 위에 변동분 반영
    const initialCounts = { "정상": 0, "위험": 0, "지연": 0, "납품": 0, "기획": 0 };
    TF_INITIAL.projects.forEach(p => { if (initialCounts[p.status] !== undefined) initialCounts[p.status]++; });
    const base = { "정상": 14, "위험": 4, "지연": 2, "납품": 3, "기획": 6 };
    s.portfolio = {
      labels: ["정상", "위험", "지연", "납품 중", "기획"],
      values: [
        base["정상"] + (counts["정상"] - initialCounts["정상"]),
        base["위험"] + (counts["위험"] - initialCounts["위험"]),
        base["지연"] + (counts["지연"] - initialCounts["지연"]),
        base["납품"] + (counts["납품"] - initialCounts["납품"]),
        base["기획"] + (counts["기획"] - initialCounts["기획"])
      ].map(v => Math.max(0, v))
    };
  }

  // 태스크
  function addTask(payload) {
    update(s => {
      const id = "T" + (s.counters.task++);
      const list = s.tasks[payload.column] || s.tasks.todo;
      list.unshift({
        id,
        prio: payload.prio || "med",
        title: payload.title || "신규 태스크",
        who: payload.who || s.company.user.initials,
        due: payload.due || "—"
      });
    });
  }

  function moveTask(id, fromCol, toCol) {
    update(s => {
      const idx = s.tasks[fromCol].findIndex(t => t.id === id);
      if (idx >= 0) {
        const [item] = s.tasks[fromCol].splice(idx, 1);
        s.tasks[toCol].unshift(item);
      }
    });
  }

  function removeTask(id, col) {
    update(s => {
      s.tasks[col] = s.tasks[col].filter(t => t.id !== id);
    });
  }

  // 팀 멤버 워크로드
  function updateMemberLoad(id, load) {
    update(s => {
      const m = s.team.find(x => x.id === id);
      if (m) m.load = Math.max(0, Math.min(100, Number(load)));
    });
  }

  // 활동 피드 추가
  function logActivity(text, meta) {
    update(s => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      s.activity.unshift({
        time: `${hh}:${mm}`,
        who: s.company.user.name,
        text,
        meta: meta || "내가 작성"
      });
      if (s.activity.length > 20) s.activity.length = 20;
    });
  }

  // 지역(지점 추가)
  function addBranch(regionCode, payload) {
    update(s => {
      const r = s.regions.find(x => x.code === regionCode);
      if (r) {
        r.branches += 1;
        r.employees += Number(payload.employees) || 0;
        r.revenue += Number(payload.revenue) || 0;
        r.branchList.push({
          name: payload.name || "신규 지점",
          meta: `${payload.type || "영업"} · 직원 ${payload.employees || 0}명`,
          value: `${payload.revenue || 0}억`
        });
      }
    });
  }

  function removeBranch(regionCode, branchName) {
    update(s => {
      const r = s.regions.find(x => x.code === regionCode);
      if (r) {
        const b = r.branchList.find(x => x.name === branchName);
        if (b) {
          r.branchList = r.branchList.filter(x => x.name !== branchName);
          r.branches = r.branchList.length;
          // 직원수/매출은 단순화: 그대로 둠 (실제 시스템이라면 재계산)
        }
      }
    });
  }

  return {
    get, subscribe, reset, update,
    addDeal, removeDeal, updateDealStage,
    addProject, removeProject, updateProjectProgress,
    addTask, moveTask, removeTask,
    updateMemberLoad, logActivity,
    addBranch, removeBranch
  };
})();

// 다른 탭에서의 변경 사항도 반영
window.addEventListener("storage", (e) => {
  if (e.key === STORAGE_KEY) {
    // 페이지 새로고침으로 단순 처리
    location.reload();
  }
});
