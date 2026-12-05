# Claude Code + Playwright MCP 로 유튜브 커뮤니티 게시물 올리기

터미널 한 줄로 유튜브 커뮤니티(게시물) 글을 올리는 설정입니다.
**반드시 내 PC(크롬이 로그인된 컴퓨터)에서** 실행하세요.

## 1. 준비물
- Node.js 18 이상 (`node -v`)
- Claude Code (`npm i -g @anthropic-ai/claude-code`)
- 유튜브에 로그인된 Google Chrome

## 2. 로그인된 크롬에 연결 (권장: 확장 프로그램 방식)
`.mcp.json` 은 `@playwright/mcp --extension` 모드입니다. 평소 쓰는 크롬 프로필(로그인 상태)을 그대로 씁니다.

1. 크롬에 **"Playwright MCP Bridge"** 확장 프로그램을 설치합니다.
   (스토어에 없으면 github.com/microsoft/playwright-mcp Releases 에서 받아 `chrome://extensions` → 개발자 모드 → "압축해제된 확장 프로그램 로드")
2. 크롬을 켜 둡니다. 처음 연결할 때 나오는 허용 창에서 허용합니다.

### 대안: CDP(원격 디버깅 포트) 방식
크롬 136 버전부터 **기본 프로필**에서는 원격 디버깅이 막혀 있어 별도 프로필을 씁니다(최초 1회 로그인 필요).

```bash
# macOS
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --remote-debugging-port=9222 --user-data-dir="$HOME/.chrome-claude"
# Windows (PowerShell)
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --remote-debugging-port=9222 --user-data-dir="$env:USERPROFILE\.chrome-claude"
```
열린 창에서 유튜브에 한 번 로그인한 뒤 `.mcp.json` 의 `args` 를 바꿉니다.
```json
"args": ["-y", "@playwright/mcp@latest", "--cdp-endpoint", "http://localhost:9222"]
```

## 3. 연결 확인
```bash
cd Beziobot
claude            # 처음 실행 시 "playwright" MCP 서버 사용을 승인
/mcp              # playwright 가 connected 인지 확인
```

## 4. 한 줄로 게시
```bash
# 게시 버튼 누르기 직전까지만 (처음엔 이걸로 검토)
claude -p "/yt-post 테스트 글입니다 --draft" --allowedTools "mcp__playwright__*"

# 실제 게시
claude -p "/yt-post 골드클리커 v0.2 업데이트! 새 업그레이드 3종 추가 #인디게임" --allowedTools "mcp__playwright__*"
```
- `--allowedTools` 는 이번 실행에서만 Playwright 도구를 묻지 않고 쓰도록 허용합니다. (`-p` 모드는 승인 창을 띄울 수 없어서 필요)
- Claude Code 대화창 안에서는 `/yt-post 내용` 만 입력하면 됩니다.

## 주의사항
- 커뮤니티 게시물은 채널이 자격 요건을 충족해야 작성할 수 있습니다.
- 유튜브 화면은 자주 바뀌므로 고정 선택자 대신 Claude 가 매번 화면(snapshot)을 읽고 버튼을 찾습니다.
- 짧은 시간에 대량으로 게시하면 스팸으로 판단될 수 있으니 사람이 올리는 정도의 빈도로 쓰세요.
