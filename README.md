# Thoughts — Wiki edition

철학 저작을 원문 그대로 탐색하기 위한 읽기 전용 문헌 위키입니다. 웹에서 작성하거나 관리하는 기능은 없습니다. Markdown을 직접 수정한 뒤 빌드하여 `wiki-data.js`를 생성합니다.

## 구조

- `index.html` — 공통 화면
- `wiki.css` — 반응형 편집 레이아웃 및 다크 모드
- `wiki.js` — 문헌 트리, 목차, 색인, 검색, 상호 참조 및 열람 기능
- `wiki-data.js` — 생성된 문헌 데이터 (현재 공개된 전체 위키 문헌)
- `home.js` — 독해 시작 경로, 전체 부별 목차, 주요 색인 및 최근 열람
- `access.css` — 메인 화면 디자인 및 접근성·반응형 보완
- `build_wiki.py` — 정본 형식의 Markdown을 위키 데이터로 변환
- `requirements.txt` — 빌드 의존성

## 로컬 열람 및 콘텐츠 갱신

Python 3.10 이상과 Node.js 18 이상에서 아래 명령을 실행합니다. `source.md`는 본인이 관리하는 원문 파일입니다. `source.md`는 공개 저장소에 커밋하지 마십시오.

```sh
python -m pip install -r requirements.txt
python build_wiki.py source.md -o wiki-data.js
node build_site.cjs
python -m http.server 8000
```

`http://localhost:8000/`을 브라우저에서 엽니다. 빌드된 사이트는 서버에서 별도 처리하지 않는 정적 HTML/CSS/JS이며, 디렉터리 URL을 사용하므로 로컬 HTTP 서버에서 열람합니다. 생성 데이터에는 원문 전체가 포함되므로 공개하려는 판본에 한하여 공개 저장소에 배포하십시오. 원문 파일 자체는 로컬에서 관리하며, 공개할 판본의 생성 데이터만 저장소에 반영합니다.

## 연결 규칙

- 부·장·부록·한문 명제·통합 모토는 원문의 제목과 순서에 따라 분리합니다.
- 부록 G의 P01~P24 및 서문의 용어 정의를 별도 참조 항목으로도 열람할 수 있습니다. 새 명제를 집필하는 과정이 아닙니다.
- `제35장 2–7절`, `§35.001`, `P17`, `부록 G` 등 원문에 명시된 참조를 연결합니다. 범위 참조의 본문 링크는 첫 대상이며, 하단 참조 목록에서 범위의 모든 대상을 열 수 있습니다. 대상 범위가 파악되지 않을 경우 장 단위로 연결됩니다.
- 정확한 명제 문언이나 주요 용어의 동일한 출현은 별도의 연결 유형으로 표시합니다. 이는 두 개념의 동치나 논리적 의존 관계를 입증하지 않습니다.
- 역링크에는 확인 가능한 원문 내 위치를 사용합니다. 동일 문언의 링크는 문헌당 첫 출현에 삽입합니다.
- 장 식별자 `ch-27`, 문단 식별자 `p27-005`, 번호가 붙은 절 식별자 `s-07`은 원문 번호를 사용합니다. 예: `#/ch-27?at=p27-005`. 번호가 없는 절은 제목 기반입니다. 번호나 제목을 변경하면 해당 주소도 바뀔 수 있습니다.
- 외부 링크와 Markdown의 표·인용·목록·강조는 안전하게 렌더링합니다. 원문의 HTML은 렌더링하지 않으며 알려진 문단 식별자만 변환합니다.
- 변환기는 현재 첨부 정본의 구조를 대상으로 합니다. 임의의 Markdown 문서에서 동일한 분할이 보장되지 않습니다.

## 배포

GitHub Pages를 `main` / `(root)`에서 배포할 수 있습니다. 현재 공개 저장소에는 전체 생성 위키 데이터가 포함됩니다. 이전 v0.2 화면은 `legacy.html`에 보존합니다. 개별 문헌은 read/<id>/index.html로 생성됩니다.

## v0.4 — 홈 및 접근성

홈에서 독해 시작 경로, 전체 19부 목차, 문헌 종류별 색인과 핵심 용어로 진입할 수 있습니다. 최근 열람 기록과 글자 크기·테마·집중 읽기 설정은 브라우저 로컬 저장소에만 보존됩니다. 모바일 문헌 탐색은 페이지 흐름에 있는 접이식 영역이며, Ctrl/⌘+K로 검색창을 사용할 수 있습니다. 페이지 이동과 같은 문헌 내 절 이동에 키보드 포커스를 제공합니다. 이 변경은 전체 WCAG 적합성 인증을 의미하지 않습니다.

## v0.5 — 웹앱 설치

- `manifest.webmanifest`: Thoughts 앱 이름, GitHub Pages 범위, 독립 실행 모드, 일반 및 마스크 대응 아이콘, 문헌 바로가기.
- `favicon.svg`, `favicon.ico`, `icons/`: 브라우저 탭, Windows 바로가기, iOS 홈 화면, Android 적응형 아이콘.
- `install.js`, `install.css`: 설치 안내, 지원 브라우저의 설치 창, 독립 실행 뒤로 가기, 시스템 테마 색상 및 안전 영역 대응.

Safari에서는 공유 → 홈 화면에 추가 → 웹 앱으로 열기, Chrome/Edge에서는 앱 설치 메뉴를 사용합니다. 이미 설치한 아이콘은 OS 캐시에 따라 다시 추가해야 갱신될 수 있습니다. 이 버전은 온라인 열람용입니다. 별도의 서비스 워커 캐시를 도입하지 않아 문헌 개정 시 오래된 자체 캐시가 남지 않도록 했습니다. 브라우저 자체 캐시는 별도로 적용됩니다.

## v0.6 — SEO Edition

`wiki-data.js`를 갱신한 뒤 `node build_site.cjs`로 홈, 색인, 소개, 개별 문헌과 `sitemap.xml`을 생성하고 함께 커밋합니다. `site-template.txt`와 `home.js`가 공통 화면의 원본입니다. 생성 HTML을 직접 수정하지 마십시오. 기존 `#/ch-35?at=p35-001` 링크는 `/read/ch-35/#p35-001`로 연결됩니다. 본문·문헌 링크는 JavaScript 없이도 열람 가능합니다. 검색과 열람 설정은 JavaScript가 필요합니다. Search Console에는 URL 접두어 `https://enzolisianthus.github.io/thoughts/`를 등록하고 `sitemap.xml`을 제출합니다. 프로젝트 저장소는 호스트 루트 robots.txt를 제어하지 않습니다. 검색 순위나 색인은 보장되지 않습니다. 도메인 변경은 `node build_site.cjs https://example.org/`로 재생성하십시오.

`node build_site.cjs --check` validates generated files, canonical addresses, structured data and internal links/anchors without rewriting files.

## 타이포그래피

공통 `wiki.css`에서 Google Fonts의 Noto Sans KR (100–900) 및 Noto Serif KR (200–900) 가변 웹폰트를 불러옵니다. PC에서 확인한 제목 500, 부제 600, 설명 및 본문 400을 비롯한 기존 굵기와 레이아웃은 유지합니다. `display=swap`과 기존 시스템 대체 글꼴을 사용합니다. 외부 폰트 서버에 접근할 수 없거나 지원되지 않는 글리프는 대체 글꼴로 표시될 수 있습니다. 폰트는 SIL Open Font License로 제공됩니다.

장문 본문은 Noto Sans KR 400으로 읽기 편하게 구성하며, 본문 소제목·인용·목록도 이를 상속합니다. 대표 저작 제목과 문헌 제목의 Noto Serif KR 및 기존 글자 크기·행간은 유지합니다.
