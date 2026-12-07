# Thoughts

읽기와 탐색을 위한 철학 아카이브. HTML/CSS/JavaScript 정적 사이트이며 콘텐츠는 Git 저장소에서 직접 수정합니다. 웹 편집기, 관리자 UI, 서버, 외부 라이브러리는 사용하지 않습니다.

## 실행

`index.html`을 브라우저에서 열거나 GitHub Pages에서 main / (root)를 배포합니다. 검색·필터는 브라우저에서 작동합니다.

## 구조

- `index.html`: 공통 헤더와 푸터
- `styles.css`: 목록 중심 레이아웃, 본문 타이포그래피, 모바일·인쇄·다크 모드
- `archive.js`: 분류 및 기록 데이터
- `app.js`: 색인, 검색, URL 상태, 본문 목차 및 열람
- `favicon.svg`: 사이트 아이콘

## 콘텐츠 등록

`archive.js`의 entries 배열에 기록 객체를 추가합니다. 아래는 형식 설명용 예시이며 실제 콘텐츠가 아닙니다.

```js
{
  id: "unique-record-id",
  category: "notes", // works | propositions | notes | questions
  title: "기록 제목",
  summary: "요약",
  date: "YYYY-MM-DD",
  version: "v1.0", // 선택
  tags: ["주제"],
  body: [
    { type: "heading", text: "소제목" },
    { type: "paragraph", text: "본문" },
    { type: "quote", text: "인용문" },
    { type: "list", items: ["항목 1", "항목 2"] }
  ]
}
```

id는 고유하며 가급적 변경하지 않습니다. 날짜는 ISO 형식입니다. 본문은 HTML이 아닌 텍스트 블록으로 저장합니다. 목록과 본문 검색, 분류별 개수, 주제 색인, 목차가 자동 생성됩니다. 기록 링크는 `#/record/<id>`, 본문 절 링크는 `?section=section-<블록 인덱스>` 형식입니다. 블록 순서를 변경하면 절 링크가 달라질 수 있습니다. 검색과 필터 상태도 URL에 저장됩니다. Ctrl/⌘+K로 검색에 접근합니다.

현재 공개 저장소이며 비공개 대화나 민감한 정보를 추가하지 않습니다.

## 디자인 개정 v0.2

홍보용 랜딩 화면, 장식 도형, 카드, 시스템 버전 표시를 제거하고 첫 화면을 실제 문헌 색인으로 변경했습니다. 문헌 목록과 읽기 화면에 명확한 계층을 둡니다. 참고 자료:

- https://github.com/febbhav/signs-of-ai-design
- https://www.nngroup.com/articles/cards-component/
- https://www.nngroup.com/articles/table-of-contents/
- https://plato.stanford.edu/contents.html
- https://design-guide.publishing.service.gov.uk/patterns/search-filter/

해시 라우팅 기반이므로 개별 문헌의 검색 엔진 최적화용 정적 HTML 생성은 아직 포함하지 않습니다.
