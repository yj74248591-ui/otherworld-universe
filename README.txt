OTHERWORLD - MOON SURFACE EXPLORER (prototype update)

이 업데이트는 기존 저장소에 파일 1개를 추가하고 index.html에 스크립트 태그 1줄을 넣는 방식입니다.
기존 파일을 덮어쓰지 않습니다.

1) moon-exploration.js 파일을 저장소 최상위 폴더(index.html, script.js가 있는 위치)에 업로드합니다.
2) index.html을 열고 맨 아래의 기존 스크립트 3개 다음, </body> 바로 앞에 아래 한 줄을 추가합니다.

    <script type="module" src="moon-exploration.js?v=moon-surface-prototype-1"></script>

기존 스크립트 순서는 그대로 둡니다. 예시:

    <script src="renderer.js?v=country-outline-1"></script>
    <script src="script.js?v=motion-controls-12"></script>
    <script src="extras.js?v=solar-occultation-1"></script>
    <script type="module" src="moon-exploration.js?v=moon-surface-prototype-1"></script>
  </body>

3) 커밋 후 GitHub Pages 배포가 끝나면 사이트를 강력 새로고침(Ctrl+F5)합니다.
4) 태양계에서 달을 클릭하면 정보창 상단에 '달 표면 탐사 참가하기' 버튼이 표시됩니다.

조작:
- W/A/S/D: 이동
- 마우스: 시점 조작 (화면 클릭으로 포인터 고정)
- Shift: 달리기
- '태양계로 돌아가기': 탐사 종료
- Esc: 마우스 포인터 고정 해제

주의 / 현재 구현 범위:
- 이 버전은 브라우저에서 실행되는 3D 달 표면 단독 탐사 프로토타입입니다.
- 지형은 절차적으로 생성되며, 실제 달 고도 데이터(DEM)로 측정된 지형은 아닙니다.
- 지구는 달 앞면의 탐사 구역에서 보이도록 배치한 무대용 구체이며, 실제 천문력 기반 위치·위상·크기·월면 경도 계산은 아직 연결하지 않았습니다.
- 다른 플레이어 표시나 서버 동기화는 포함하지 않습니다. 온라인 멀티플레이가 연결된 것으로 표시하지 않습니다.
- Three.js는 jsDelivr CDN에서 불러옵니다. 인터넷 연결이 필요합니다.
- 성능이 낮은 기기에서는 지형 분할 수/바위 수를 줄여야 할 수 있습니다.
