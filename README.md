# 한번에판매 — 프론트엔드 웹 MVP v1

여러 중고 앱(당근·번개장터·중고나라)에 같은 물건을 올린 판매자가, 한 곳에서 팔린 뒤 남은 앱의 글까지 한 번에 정리하게 돕는 판매 관리 도우미.

- 배포 URL: https://all-at-once-two.vercel.app
- 스펙: `openspec/changes/mvp-v1-frontend/` (proposal · spec · tasks), 개발 규칙: `CLAUDE.md`

## 실행

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # 타입 검사 + dist/ 생성
```

환경변수·API 키·서버가 필요 없습니다. 데이터는 이 브라우저의 localStorage에만 저장됩니다.

## 시연 방법

화면 하단 회색 점선 "체험 도구"를 쓰면 됩니다.

- **예시 데이터 채우기** — 홈(Empty)에서는 시나리오 3종을 목록에 넣고, 물건 올리기 화면에서는 유모차 시나리오를 입력 칸에 채웁니다.
- **오류 Fallback 체험** — 켜면 초안 생성이 실패합니다. 1회째 오류 화면, [다시 시도]로 2회째 실패하면 기본 문구로 채워집니다.
- **3시간 지난 것으로 보기** — 정리 중인 물건의 판매 시각을 3시간 전으로 바꿔 홈 경고 줄을 바로 확인합니다.
