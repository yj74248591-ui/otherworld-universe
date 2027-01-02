OTHERWORLD 달 표면 멀티플레이 - 무료 시작용 업데이트
====================================================

이번 패키지는 기존 달 표면 탐사 프로토타입에 Cloudflare Workers + SQLite Durable Object 기반의 실시간 멀티플레이를 추가합니다.

현재 설계 한도(무료 테스트용)
- 하나의 논리적인 달 탐사 공간
- 동시 접속 최대 8명
- 서버가 플레이어 간 거리를 계산하고 100m 이내에만 위치 정보를 전달
- 클라이언트 위치 업데이트는 2회/초(0.5초 간격)
- 서버가 보내는 메시지는 과금 요청 수에서 제외되는 Cloudflare WebSocket 정책을 활용
- 접속이 끊기면 다른 플레이어 화면에서 캐릭터 제거
- 서버 주소가 비어 있거나 서버에 접속할 수 없으면 싱글플레이로 계속 탐험

주의: 이건 무료 사용량 내 소규모 테스트용 설정입니다. 무료 한도는 무제한이 아니며 8명 접속을 하루 종일 계속 유지하면 Durable Objects 일일 요청 한도에 가까워질 수 있습니다. 100만/1억 명 동시 접속을 지원한다는 뜻이 아닙니다. 무료 한도 초과 시 멀티플레이 접속/메시지가 실패할 수 있으며 자동으로 유료 요금제로 바뀌도록 설정하지 않았습니다.

A. Cloudflare 실시간 서버 배포 (한 번만 하면 됨)
----------------------------------------------------
1. https://dash.cloudflare.com/ 에서 계정을 만들거나 로그인합니다.
2. Workers & Pages의 Free 플랜으로 시작합니다. 유료 플랜으로 업그레이드하지 마세요.
3. 컴퓨터에 Node.js LTS를 설치합니다: https://nodejs.org/
4. 이 ZIP 압축을 푼 폴더에서 cloudflare-worker 폴더로 이동합니다.
   예: 다운로드 폴더에 압축을 풀었다면 PowerShell에서 아래처럼 입력합니다.

   cd "$HOME\Downloads\otherworld-multiplayer-update\cloudflare-worker"

5. 아래 명령을 실행합니다.

   npx wrangler@4 login
   npx wrangler@4 deploy

6. 브라우저가 열리면 Cloudflare 로그인을 승인합니다.
7. 배포가 끝나면 터미널에 workers.dev 주소가 나옵니다. 예시 형식:
   https://otherworld-moon-multiplayer.YOUR-SUBDOMAIN.workers.dev
   위 주소는 예시이며 실제 YOUR-SUBDOMAIN은 배포 결과에 표시된 값을 사용해야 합니다.

   이 주소 앞의 https를 wss로 바꾸고 끝에 /api/moon을 붙입니다.
   예: wss://otherworld-moon-multiplayer.YOUR-SUBDOMAIN.workers.dev/api/moon

B. 웹사이트 파일 설정
----------------------
1. moon-exploration.js 파일을 GitHub 저장소 최상위 폴더(index.html과 같은 위치)에 업로드합니다.
   - 이전에 받은 moon-exploration.js가 있다면 이 패키지의 파일로 교체합니다.
2. moon-multiplayer-config.js 파일도 저장소 최상위 폴더에 업로드합니다.
3. moon-multiplayer-config.js를 편집하고 빈 따옴표 안에 본인의 Worker 주소를 붙여 넣습니다.

   window.OTHERWORLD_MULTIPLAYER_URL = "wss://실제-worker-주소.workers.dev/api/moon";

4. index.html 맨 아래에서 기존 세 스크립트 다음, </body> 바로 앞에 다음 두 줄을 추가합니다.

   <script src="moon-multiplayer-config.js?v=1"></script>
   <script type="module" src="moon-exploration.js?v=moon-multiplayer-1"></script>

   기존 스크립트는 지우거나 순서를 바꾸지 마세요. 기존에 moon-exploration.js 한 줄을 넣었다면 그 줄만 위 두 줄로 교체합니다.
5. 세 파일을 GitHub에 커밋합니다. Cloudflare Worker 파일은 웹사이트 최상위가 아니라 cloudflare-worker 폴더 안에 둡니다.

C. 테스트
----------
1. 사이트를 열고 닉네임을 정합니다.
2. 달을 선택하고 '달 표면 탐사 참가하기'를 누릅니다.
3. 왼쪽 위에 '멀티플레이 연결됨'과 주변 인원이 표시되는지 확인합니다.
4. 브라우저 시크릿 창이나 다른 컴퓨터에서 같은 사이트를 열고 다른 닉네임으로 들어가 달 표면에 참가합니다.
5. 두 캐릭터가 서로 100m 안에 있으면 보이고, 100m 밖으로 이동하면 서로 사라져야 합니다.

D. 무료 한도 / 안전
-------------------
- Cloudflare Workers Free는 100,000 요청/일 한도가 있습니다.
- SQLite Durable Objects Free는 100,000 요청/일, 13,000 GB-s/일 등의 한도가 있습니다.
- Cloudflare는 Durable Object WebSocket 수신 메시지를 20:1 비율로 요청량에 반영하며, WebSocket 발신 메시지는 요청으로 과금하지 않는다고 안내합니다. 이 패키지는 8명 x 초당 2회 업데이트를 기준으로 대략 69,120 요청/일 수준으로 설계했습니다(연결/기타 사용량은 별도).
- 이 수치는 설계 추정치이며 실제 계정의 다른 Worker/DO 사용량, 연결 재시도, 브라우저 수 등에 따라 달라집니다.
- Worker 설정의 MAX_PLAYERS는 8이며 코드에서도 8명으로 제한합니다.
- 무료 한도를 초과하면 Cloudflare에서 작업이 실패할 수 있습니다. 결제/유료 업그레이드를 자동으로 실행하는 코드는 없습니다.
- 닉네임은 서버로 전송되지만 실명·연락처·비밀번호는 수집하지 않습니다. 계정 로그인/인증은 아직 없습니다. 닉네임 중복을 막는 기능도 없습니다.
- 한 개의 공용 Durable Object가 모든 플레이어 위치를 중계하는 초기 프로토타입입니다. 대규모 서비스에서는 여러 공간 셀로 분할하는 확장이 필요합니다.

문제가 생기면 Cloudflare 배포 터미널의 오류 또는 브라우저 개발자 도구(F12) Console 메시지를 보내 주세요.
