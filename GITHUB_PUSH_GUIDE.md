# GitHub 푸시 가이드

이 문서는 **테크플로우(주) 사내 운영 대시보드** 프로젝트를 GitHub에 업로드하는 방법을 단계별로 설명합니다. GitHub 계정만 있으면 누구나 따라 할 수 있도록 작성했습니다.

---

## 사전 준비

1. **GitHub 계정** — [https://github.com](https://github.com) 에서 무료 가입
2. **Git 설치 확인**
   ```bash
   git --version
   ```
   설치되어 있지 않다면 [https://git-scm.com/downloads](https://git-scm.com/downloads) 에서 다운로드하세요.

3. **압축 해제** — `techflow-dashboard_submission.zip` 파일을 적당한 폴더에 압축 해제합니다.

---

## 1단계: GitHub에서 새 저장소 만들기

1. GitHub에 로그인 후 우측 상단 **+** → **New repository** 클릭
2. 다음과 같이 입력합니다:
   - **Repository name**: `techflow-dashboard` (또는 원하는 이름)
   - **Description**: `테크플로우(주) 사내 운영 대시보드` (선택 사항)
   - **Public** 선택 (GitHub Pages 무료 배포를 위해)
   - **Add a README file** 체크 해제 (이미 README가 있음)
   - **Add .gitignore** 와 **Choose a license** 도 체크 해제
3. **Create repository** 버튼 클릭

저장소가 생성되면 표시되는 **저장소 URL**을 복사해 둡니다. 예시:
```
https://github.com/사용자이름/techflow-dashboard.git
```

---

## 2단계: 로컬에서 Git 초기화하고 푸시

터미널(또는 명령 프롬프트)을 열고, 압축 해제한 폴더로 이동합니다.

```bash
# 폴더로 이동 (경로는 본인 환경에 맞게 수정)
cd techflow-dashboard

# Git 초기화
git init

# 기본 브랜치 이름을 main으로 설정
git branch -M main

# 사용자 정보 설정 (처음 한 번만)
git config user.name "본인 이름"
git config user.email "본인이메일@example.com"

# 모든 파일 스테이지에 추가
git add .

# 첫 커밋
git commit -m "feat: 테크플로우 사내 운영 대시보드 초기 커밋"

# 원격 저장소 연결 (URL은 본인 저장소 주소로 변경)
git remote add origin https://github.com/사용자이름/techflow-dashboard.git

# 푸시
git push -u origin main
```

> **인증 안내** — `git push` 실행 시 GitHub 로그인 창이 뜨거나, 토큰을 요구할 수 있습니다.
> - 처음 사용자: GitHub Personal Access Token 생성 후 비밀번호 대신 입력
>   ([토큰 발급 안내](https://docs.github.com/ko/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens))
> - 또는 [GitHub Desktop](https://desktop.github.com/) 같은 GUI 도구를 사용하면 더 간단합니다.

---

## 3단계: GitHub Pages로 배포 (선택 사항)

웹에서 누구나 접속해 볼 수 있게 하려면 GitHub Pages를 활성화합니다.

1. 저장소 페이지 → **Settings** 탭 클릭
2. 좌측 메뉴에서 **Pages** 선택
3. **Build and deployment** 섹션에서:
   - **Source**: `Deploy from a branch` 선택
   - **Branch**: `main` / `/ (root)` 선택
   - **Save** 클릭
4. 약 1~2분 후 페이지 상단에 다음과 같은 URL이 표시됩니다:
   ```
   https://사용자이름.github.io/techflow-dashboard/
   ```
   이 주소를 브라우저에 입력하면 대시보드가 열립니다.

---

## 4단계: 이후 수정사항 푸시하기

파일을 수정한 뒤에는 다음 명령어를 반복합니다.

```bash
git add .
git commit -m "수정 내용 간단 설명"
git push
```

---

## 자주 발생하는 문제

### `git push` 시 인증 오류
```
fatal: Authentication failed for ...
```
→ GitHub 비밀번호 대신 **Personal Access Token**을 사용해야 합니다. 토큰은 GitHub → Settings → Developer settings → Personal access tokens 에서 생성합니다.

### 한글 파일명 깨짐 (Windows / macOS)
```bash
git config --global core.quotepath false
```

### GitHub Pages가 404를 반환
- 저장소가 **Public** 인지 확인
- Settings → Pages 에서 **Source 브랜치**가 정확히 지정되어 있는지 확인
- 배포에는 1~2분 소요됩니다 (최초 배포는 더 오래 걸릴 수 있음)

### 변경 사항이 GitHub Pages에 반영되지 않음
브라우저 캐시 문제일 수 있습니다. **Ctrl/Cmd + Shift + R** 로 강제 새로고침 해보세요.

---

## 폴더 구조 (압축 해제 후)

```
techflow-dashboard/
├── index.html              # 대시보드 메인
├── sales.html              # 영업 · 매출
├── projects.html           # 프로젝트
├── team.html               # 팀
├── tasks.html              # 태스크 · 캘린더
├── regions.html            # 지역 현황 (한국 지도)
├── css/styles.css
├── js/                     # data, state, ui, charts, korea-map, main
├── screenshots/            # 페이지별 캡처 6장
├── README.md
├── GITHUB_PUSH_GUIDE.md    # 이 파일
└── github_링크.txt          # 푸시 완료 후 본인 저장소 URL을 적어 두는 메모
```

---

문의 사항이 있으면 README.md를 함께 참고하세요. 즐거운 작업 되시기 바랍니다! 🚀
