/* ============================================================
   테크플로우(주) — 초기 데이터 (전체 한국어)
   FY2026 · 2분기 (4월 ~ 6월)
   ============================================================ */

const TF_INITIAL = {
  company: {
    name: "테크플로우(주)",
    division: "솔루션사업본부 · 서울본사",
    period: "FY2026 · 2분기 (4월 ~ 6월)",
    user: { name: "박지원", role: "운영팀 리드", initials: "박" }
  },

  /* ===== KPI ===== */
  kpis: [
    {
      key: "revenue",
      label: "분기 매출",
      value: 12.84, // 억
      unit: "억원",
      delta: "전 분기 대비 +12.4%",
      direction: "up",
      spark: [6.2, 6.8, 7.1, 7.0, 7.8, 8.4, 8.2, 8.9, 9.4, 10.2, 10.8, 12.4]
    },
    {
      key: "deals",
      label: "진행 중 영업기회",
      value: 47,
      unit: "건",
      delta: "이번 주 신규 +6건",
      direction: "up",
      spark: [30, 32, 35, 33, 38, 40, 39, 42, 45, 44, 46, 47]
    },
    {
      key: "delivery",
      label: "프로젝트 적기 납품률",
      value: 92,
      unit: "%",
      delta: "전월 대비 +3.1pt",
      direction: "up",
      spark: [82, 84, 85, 83, 86, 88, 87, 89, 90, 91, 90, 92]
    },
    {
      key: "cycle",
      label: "평균 영업 사이클",
      value: 18.4,
      unit: "일",
      delta: "목표 대비 -2.6일",
      direction: "down",
      spark: [24, 23, 22, 22, 21, 20, 21, 20, 19, 19, 18, 18.4]
    }
  ],

  /* ===== 매출 추이 ===== */
  revenue: {
    months: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"],
    actual:   [3.20, 3.48, 3.76, 3.92, 4.18, 4.46, 4.72, 4.88, null, null, null, null],
    target:   [3.30, 3.50, 3.70, 3.90, 4.10, 4.30, 4.50, 4.70, 4.90, 5.10, 5.30, 5.60],
    forecast: [null, null, null, null, null, null, null, 4.88, 5.02, 5.28, 5.52, 5.80]
  },

  /* ===== 매출 구성 ===== */
  segments: {
    labels: ["대기업 SaaS", "중견기업", "공공부문", "스타트업", "리셀러"],
    values: [42, 26, 14, 11, 7]
  },

  /* ===== 영업 파이프라인 ===== */
  pipeline: [
    { stage: "리드 확보",   key: "lead",    count: 184, amount: "24억" },
    { stage: "검증 단계",   key: "qual",    count: 96,  amount: "16억" },
    { stage: "제안 진행",   key: "prop",    count: 47,  amount: "9.2억" },
    { stage: "협상 단계",   key: "neg",     count: 19,  amount: "4.1억" },
    { stage: "수주 완료",   key: "won",     count: 11,  amount: "2.9억" }
  ],

  /* ===== 영업 기회(딜) ===== */
  deals: [
    { id: "TF-2618", account: "한성은행",        owner: "강민재", value: 86, stage: "협상",   stageClass: "amber", prob: 78, close: "06.24" },
    { id: "TF-2611", account: "옴니로지스틱스",  owner: "윤소연", value: 72, stage: "제안",   stageClass: "blue",  prob: 62, close: "07.02" },
    { id: "TF-2604", account: "볼티오에너지",    owner: "박지원", value: 64, stage: "협상",   stageClass: "amber", prob: 71, close: "06.28" },
    { id: "TF-2599", account: "나라에듀그룹",    owner: "임도현", value: 58, stage: "수주",   stageClass: "green", prob: 100,close: "05.14" },
    { id: "TF-2587", account: "폴라리스보험",    owner: "강민재", value: 52, stage: "제안",   stageClass: "blue",  prob: 55, close: "07.11" },
    { id: "TF-2576", account: "화성제조",        owner: "조해린", value: 48, stage: "검증",   stageClass: "navy",  prob: 42, close: "07.18" },
    { id: "TF-2562", account: "블루파인리테일",  owner: "윤소연", value: 39, stage: "협상",   stageClass: "amber", prob: 80, close: "06.21" },
    { id: "TF-2554", account: "정선관광공사",    owner: "박지원", value: 35, stage: "실주",   stageClass: "red",   prob: 0,  close: "05.09" }
  ],

  /* ===== 프로젝트 ===== */
  projects: [
    { code: "PRJ-104", name: "Atlas 마이그레이션 (한성은행)",       client: "한성은행",       manager: "강민재", progress: 78, status: "정상",   statusClass: "green", due: "2026-07-15", risk: "낮음",  riskClass: "gray"  },
    { code: "PRJ-098", name: "옴니옵스 2차 롤아웃",                client: "옴니로지스틱스", manager: "윤소연", progress: 54, status: "위험",   statusClass: "amber", due: "2026-08-02", risk: "중간",  riskClass: "amber" },
    { code: "PRJ-091", name: "볼티오 스마트그리드 파일럿",         client: "볼티오에너지",   manager: "박지원", progress: 32, status: "정상",   statusClass: "green", due: "2026-09-30", risk: "낮음",  riskClass: "gray"  },
    { code: "PRJ-087", name: "나라에듀 LMS 리뉴얼",                client: "나라에듀",       manager: "임도현", progress: 92, status: "납품",   statusClass: "navy",  due: "2026-06-12", risk: "낮음",  riskClass: "gray"  },
    { code: "PRJ-082", name: "폴라리스 인수심사 AI",               client: "폴라리스보험",   manager: "강민재", progress: 41, status: "정상",   statusClass: "green", due: "2026-10-18", risk: "중간",  riskClass: "amber" },
    { code: "PRJ-076", name: "블루파인 POS 통합",                  client: "블루파인리테일", manager: "윤소연", progress: 67, status: "정상",   statusClass: "green", due: "2026-07-28", risk: "낮음",  riskClass: "gray"  },
    { code: "PRJ-069", name: "화성공장 IoT 구축",                  client: "화성제조",       manager: "조해린", progress: 23, status: "지연",   statusClass: "red",   due: "2026-11-04", risk: "높음",  riskClass: "red"   }
  ],

  /* ===== 포트폴리오 ===== */
  portfolio: {
    labels: ["정상", "위험", "지연", "납품 중", "기획"],
    values: [14, 4, 2, 3, 6]
  },

  /* ===== 팀 ===== */
  team: [
    { id: "MK", name: "강민재", role: "선임 영업매니저",       initials: "강", color: "#1E3A5F", deals: 12, closed: 318, load: 84 },
    { id: "SY", name: "윤소연", role: "솔루션 엔지니어",       initials: "윤", color: "#4A6FA5", deals: 8,  closed: 196, load: 71 },
    { id: "JP", name: "박지원", role: "운영팀 리드",           initials: "박", color: "#2F7A4E", deals: 6,  closed: 142, load: 92 },
    { id: "DL", name: "임도현", role: "고객성공 매니저",       initials: "임", color: "#B47514", deals: 9,  closed: 224, load: 65 },
    { id: "HC", name: "조해린", role: "구축 PM",               initials: "조", color: "#3B6E94", deals: 5,  closed: 118, load: 78 },
    { id: "TS", name: "서태우", role: "데이터 애널리스트",     initials: "서", color: "#6E4B91", deals: 0,  closed: 0,   load: 58 }
  ],

  /* ===== 활동 피드 ===== */
  activity: [
    { time: "10:42", who: "강민재", text: "<strong>한성은행</strong> 건을 <em>협상 단계</em>로 이동", meta: "영업 · 8.6억" },
    { time: "10:18", who: "임도현", text: "나라에듀 LMS 리뉴얼 <strong>최종 검수 완료</strong>",     meta: "프로젝트 · PRJ-087" },
    { time: "09:54", who: "윤소연", text: "옴니로지스틱스 <strong>2차 SOW 초안 업로드</strong>",   meta: "문서 · PDF" },
    { time: "09:33", who: "조해린", text: "화성공장 IoT <strong>이슈 제기</strong> — 센서 납기 지연", meta: "리스크 · 높음" },
    { time: "08:47", who: "서태우", text: "<strong>주간 실적 리포트</strong> 발행",                  meta: "리포트 · W20" },
    { time: "08:12", who: "박지원", text: "<strong>3분기 채용 계획</strong> 승인 (SE 2명, PM 1명)",  meta: "결재 · HR" }
  ],

  /* ===== 태스크 ===== */
  tasks: {
    todo: [
      { id: "T101", prio: "high", title: "폴라리스 인수심사 모델 v3 사양 검토", who: "박지원", due: "오늘" },
      { id: "T102", prio: "med",  title: "북부 권역 3분기 영업 계획 초안 작성", who: "강민재", due: "수요일" },
      { id: "T103", prio: "med",  title: "볼티오 데이터 거주 조항 협의",         who: "윤소연", due: "목요일" },
      { id: "T104", prio: "low",  title: "대시보드 색상 토큰 정비",               who: "서태우", due: "금요일" }
    ],
    progress: [
      { id: "T201", prio: "high", title: "Atlas 마이그레이션 스프린트 7 검수",   who: "강민재", due: "05.22" },
      { id: "T202", prio: "high", title: "화성 IoT 벤더 에스컬레이션 처리",      who: "조해린", due: "05.21" },
      { id: "T203", prio: "med",  title: "옴니옵스 2차 일정 재산정",             who: "윤소연", due: "05.23" }
    ],
    review: [
      { id: "T301", prio: "med",  title: "나라에듀 LMS UAT 서명 패키지 검토",    who: "임도현", due: "05.20" },
      { id: "T302", prio: "low",  title: "2분기 OKR 자가평가 작성",              who: "박지원", due: "05.24" }
    ],
    done: [
      { id: "T401", prio: "med",  title: "블루파인 POS UAT 환경 구축",           who: "윤소연", due: "05.18" },
      { id: "T402", prio: "high", title: "FY26 영업 보상안 발행",                who: "박지원", due: "05.17" },
      { id: "T403", prio: "low",  title: "주간 실적 리포트 발송",                who: "서태우", due: "05.19" }
    ]
  },

  /* ===== 캘린더 (2026년 5월) ===== */
  calendar: {
    title: "2026년 5월",
    today: 19,
    days: [
      { d: 27, muted: true }, { d: 28, muted: true }, { d: 29, muted: true }, { d: 30, muted: true },
      { d: 1,  events: [{ t: "2분기 킥오프", c: "" }] }, { d: 2 }, { d: 3, muted: true },
      { d: 4,  events: [{ t: "파이프라인 리뷰", c: "" }] }, { d: 5 },
      { d: 6,  events: [{ t: "Atlas 스탠드업", c: "blue" }] }, { d: 7 },
      { d: 8,  events: [{ t: "폴라리스 워크숍", c: "amber" }] }, { d: 9 }, { d: 10, muted: true },
      { d: 11 }, { d: 12, events: [{ t: "나라에듀 UAT", c: "" }] },
      { d: 13, events: [{ t: "옴니옵스 리뷰", c: "red" }] }, { d: 14, events: [{ t: "나라에듀 수주", c: "green" }] },
      { d: 15 }, { d: 16, muted: true }, { d: 17, muted: true },
      { d: 18 },
      { d: 19, today: true, events: [{ t: "운영 싱크 · 11:00", c: "red" }, { t: "볼티오 데모 · 15:30", c: "amber" }] },
      { d: 20, events: [{ t: "나라에듀 검수", c: "green" }] },
      { d: 21, events: [{ t: "화성 IoT 회의", c: "red" }] },
      { d: 22, events: [{ t: "Atlas 스프린트 7", c: "blue" }] },
      { d: 23, muted: true }, { d: 24, muted: true },
      { d: 25 }, { d: 26 }, { d: 27, events: [{ t: "2분기 회고", c: "amber" }] },
      { d: 28, events: [{ t: "폴라리스 미팅", c: "" }] },
      { d: 29 }, { d: 30, muted: true }, { d: 31, muted: true }
    ]
  },

  /* ===== 사이클 타임 ===== */
  cycle: {
    stages: ["리드→검증", "검증→제안", "제안→협상", "협상→마감"],
    current: [4.2, 6.8, 5.1, 2.3],
    target:  [5.0, 8.0, 6.0, 3.0]
  },

  /* ===== 지역(시도) 데이터 — regions.html에서 사용 ===== */
  regions: [
    { code: "11", name: "서울특별시",        short: "서울", revenue: 524, branches: 4, employees: 142, growth: 14.2,
      branchList: [
        { name: "강남지사",   meta: "총괄 · 직원 42명", value: "238억" },
        { name: "여의도지사", meta: "금융권 · 직원 38명", value: "186억" },
        { name: "을지로지사", meta: "공공 · 직원 35명",  value: "78억" },
        { name: "성수R&D센터",meta: "R&D · 직원 27명",  value: "22억" }
      ]},
    { code: "26", name: "부산광역시",        short: "부산", revenue: 184, branches: 2, employees: 38, growth: 8.7,
      branchList: [
        { name: "센텀지사",   meta: "영남 총괄 · 직원 24명", value: "138억" },
        { name: "서면사무소", meta: "영업 · 직원 14명",     value: "46억" }
      ]},
    { code: "27", name: "대구광역시",        short: "대구", revenue: 96, branches: 1, employees: 16, growth: 5.4,
      branchList: [
        { name: "동대구지사", meta: "영업 · 직원 16명", value: "96억" }
      ]},
    { code: "28", name: "인천광역시",        short: "인천", revenue: 158, branches: 2, employees: 32, growth: 11.3,
      branchList: [
        { name: "송도지사",   meta: "물류 특화 · 직원 22명", value: "118억" },
        { name: "공항물류센터", meta: "운영 · 직원 10명",     value: "40억" }
      ]},
    { code: "29", name: "광주광역시",        short: "광주", revenue: 62, branches: 1, employees: 11, growth: 3.8,
      branchList: [
        { name: "광주지사", meta: "호남 총괄 · 직원 11명", value: "62억" }
      ]},
    { code: "30", name: "대전광역시",        short: "대전", revenue: 132, branches: 1, employees: 24, growth: 9.1,
      branchList: [
        { name: "둔산지사", meta: "공공 R&D · 직원 24명", value: "132억" }
      ]},
    { code: "31", name: "울산광역시",        short: "울산", revenue: 74, branches: 1, employees: 12, growth: 6.2,
      branchList: [
        { name: "울산지사", meta: "산업 · 직원 12명", value: "74억" }
      ]},
    { code: "36", name: "세종특별자치시",    short: "세종", revenue: 88, branches: 1, employees: 14, growth: 16.8,
      branchList: [
        { name: "세종지사", meta: "공공 전담 · 직원 14명", value: "88억" }
      ]},
    { code: "41", name: "경기도",            short: "경기", revenue: 312, branches: 3, employees: 64, growth: 12.6,
      branchList: [
        { name: "판교지사",   meta: "IT기업 · 직원 32명", value: "184억" },
        { name: "수원지사",   meta: "제조 · 직원 18명",   value: "82억" },
        { name: "고양사무소", meta: "영업 · 직원 14명",   value: "46억" }
      ]},
    { code: "42", name: "강원특별자치도",    short: "강원", revenue: 38, branches: 1, employees: 6, growth: 2.1,
      branchList: [
        { name: "춘천사무소", meta: "공공 · 직원 6명", value: "38억" }
      ]},
    { code: "43", name: "충청북도",          short: "충북", revenue: 54, branches: 1, employees: 9, growth: 7.4,
      branchList: [
        { name: "청주지사", meta: "제조 · 직원 9명", value: "54억" }
      ]},
    { code: "44", name: "충청남도",          short: "충남", revenue: 82, branches: 1, employees: 14, growth: 8.9,
      branchList: [
        { name: "천안지사", meta: "제조 · 직원 14명", value: "82억" }
      ]},
    { code: "45", name: "전북특별자치도",    short: "전북", revenue: 42, branches: 1, employees: 7, growth: 4.3,
      branchList: [
        { name: "전주사무소", meta: "공공 · 직원 7명", value: "42억" }
      ]},
    { code: "46", name: "전라남도",          short: "전남", revenue: 48, branches: 1, employees: 8, growth: 3.5,
      branchList: [
        { name: "여수사무소", meta: "산업 · 직원 8명", value: "48억" }
      ]},
    { code: "47", name: "경상북도",          short: "경북", revenue: 64, branches: 1, employees: 11, growth: 5.8,
      branchList: [
        { name: "포항사무소", meta: "산업 · 직원 11명", value: "64억" }
      ]},
    { code: "48", name: "경상남도",          short: "경남", revenue: 96, branches: 2, employees: 18, growth: 7.1,
      branchList: [
        { name: "창원지사",   meta: "제조 · 직원 12명", value: "68억" },
        { name: "김해사무소", meta: "영업 · 직원 6명",  value: "28억" }
      ]},
    { code: "50", name: "제주특별자치도",    short: "제주", revenue: 28, branches: 1, employees: 5, growth: 18.4,
      branchList: [
        { name: "제주사무소", meta: "관광·공공 · 직원 5명", value: "28억" }
      ]}
  ],

  /* ===== 다음 액션 ID 카운터 ===== */
  counters: {
    deal: 2620,
    project: 105,
    task: 500
  }
};
