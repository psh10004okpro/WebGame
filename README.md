# 펀치킹 (Punch King) - 웹 클릭커 게임

샌드백을 때려 최강의 펀치킹이 되는 클릭커 게임입니다!

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Phaser](https://img.shields.io/badge/Phaser-3.60-green)
![License](https://img.shields.io/badge/license-MIT-yellow)

## 🎮 게임 특징

- **클릭 시스템**: 샌드백을 클릭하여 데미지 입히기
- **업그레이드**: 펀치력, 자동 클릭, 크리티컬 확률/배율 업그레이드
- **4가지 스킬**: 원투펀치, 박치기, 콤보 러쉬, 골드 러쉬
- **프레스티지 시스템**: 리셋 후 영구 보너스 획득
- **자동 진행**: 방치형 게임 지원
- **오프라인 보상**: 게임을 끄고 있어도 골드 획득
- **자동 저장**: 30초마다 자동 저장 + LocalStorage 지원

## 🚀 빠른 시작

### 온라인으로 플레이
웹 브라우저에서 `index.html` 파일을 열기만 하면 됩니다!

### 로컬 서버로 실행 (권장)
```bash
# Python 3
python -m http.server 8000

# Node.js (http-server)
npx http-server

# 그 다음 브라우저에서 접속
http://localhost:8000
```

## 📖 게임 방법

### 기본 조작
- **마우스 클릭** 또는 **스페이스바**: 샌드백 공격
- **U 키**: 업그레이드 패널 열기/닫기
- **ESC**: 메뉴 닫기

### 게임 진행
1. 샌드백을 클릭하여 데미지를 입힙니다
2. 적을 처치하면 골드를 획득하고 다음 스테이지로 진행
3. 골드로 업그레이드를 구매하여 더 강해집니다
4. 스킬을 사용하여 빠르게 진행합니다
5. 스테이지 100 도달 시 프레스티지로 영구 보너스 획득

### 업그레이드 종류
- **펀치력** 👊: 클릭당 데미지 +1 (비용: 10골드부터)
- **자동 클릭** 🤖: 초당 자동 클릭 +1 (비용: 100골드부터)
- **크리티컬 확률** ⭐: 크리티컬 확률 +2% (비용: 500골드부터, 최대 50%)
- **크리티컬 배율** 💥: 크리티컬 데미지 +0.5배 (비용: 1000골드부터)

### 스킬
- **원투펀치** 👊👊: 즉시 데미지 × 2 (쿨다운: 5초)
- **박치기** 💢: 즉시 데미지 × 5 (쿨다운: 10초)
- **콤보 러쉬** 🔥: 5초간 클릭 데미지 2배 (쿨다운: 20초)
- **골드 러쉬** 💰: 10초간 골드 획득 3배 (쿨다운: 30초)

### 프레스티지
- 스테이지 100 도달 시 프레스티지 가능
- 모든 골드와 업그레이드 초기화
- 프레스티지 포인트 획득 (스테이지 / 10)
- 포인트당 모든 데미지 +10% 영구 보너스

## 🎯 게임 밸런스

```javascript
// 기본 설정
- 시작 골드: 0
- 시작 펀치력: 1
- 크리티컬 기본 확률: 5%
- 크리티컬 기본 배율: 2.0배

// 스케일링
- 업그레이드 비용: 기본 비용 × (1.15^레벨)
- 적 체력: 100 × (1.15^스테이지)
- 골드 보상: 10 × (1.2^스테이지)

// 오프라인 진행
- 효율: 50%
- 최대 시간: 8시간
```

## 🗂️ 프로젝트 구조

```
punchking-clicker/
├── index.html              # 메인 HTML
├── css/
│   └── style.css          # 스타일시트
├── js/
│   ├── main.js            # Phaser 설정 및 초기화
│   ├── scenes/            # 게임 씬들
│   │   ├── BootScene.js   # 로딩 및 초기화
│   │   ├── MenuScene.js   # 메인 메뉴
│   │   ├── GameScene.js   # 메인 게임플레이
│   │   ├── UIScene.js     # 게임 UI
│   │   └── UpgradeScene.js # 업그레이드 패널
│   ├── managers/          # 게임 로직 관리자
│   │   ├── SaveManager.js     # 저장/로드
│   │   ├── UpgradeManager.js  # 업그레이드
│   │   └── SkillManager.js    # 스킬
│   └── utils/             # 유틸리티
│       ├── NumberFormatter.js # 숫자 포맷팅
│       └── Formulas.js        # 게임 공식
└── assets/                # 리소스 (선택사항)
    ├── images/
    ├── sprites/
    └── sounds/
```

## 🛠️ 기술 스택

- **게임 엔진**: Phaser 3.60+ (CDN)
- **언어**: JavaScript (ES6+)
- **저장소**: LocalStorage
- **배포**: 정적 호스팅 (GitHub Pages, Netlify 등)

## 🎨 커스터마이징

### 밸런스 조정
`js/utils/Formulas.js` 파일에서 `BALANCE` 객체를 수정하세요:

```javascript
static BALANCE = {
    STARTING_GOLD: 0,
    STARTING_CLICK_POWER: 1,
    UPGRADE_COST_MULTIPLIER: 1.15,  // 업그레이드 비용 증가율
    ENEMY_HP_MULTIPLIER: 1.15,      // 적 체력 증가율
    GOLD_REWARD_MULTIPLIER: 1.2,    // 골드 보상 증가율
    // ... 더 많은 설정
};
```

### 이미지 추가
`assets/images/` 폴더에 이미지를 추가하고 `BootScene.js`의 `preload()` 함수에서 로드하세요:

```javascript
preload() {
    this.load.image('sandbag', 'assets/images/sandbag.png');
    this.load.image('background', 'assets/images/background.png');
}
```

## 🐛 디버깅 명령어

브라우저 콘솔에서 사용 가능한 치트 명령어:

```javascript
addGold(10000)                  // 골드 추가
setStage(50)                    // 스테이지 설정
addPrestigePoints(10)           // 프레스티지 포인트 추가
maxUpgrade('punchPower')        // 업그레이드 최대 레벨
resetCooldowns()                // 스킬 쿨다운 초기화
showGameData()                  // 게임 데이터 표시
resetSave()                     // 저장 데이터 삭제
```

## 📱 모바일 지원

- 반응형 디자인 (FIT 모드)
- 터치 입력 지원
- 세로 모드 권장
- 모바일 브라우저 최적화

## 🚀 배포

### GitHub Pages
1. GitHub 저장소 생성
2. 파일 업로드
3. Settings → Pages → Source: main branch
4. 배포된 URL로 접속

### Netlify
1. Netlify에 드래그 앤 드롭
2. 자동 배포 완료

### Vercel
1. Vercel에 프로젝트 import
2. 자동 배포 완료

## 📄 라이선스

MIT License - 자유롭게 수정 및 배포 가능

## 🤝 기여

버그 제보 및 기능 제안 환영합니다!

## 📞 연락처

- 이슈: GitHub Issues
- 이메일: [Your Email]

## 🎉 즐거운 게임 되세요!

샌드백을 두들겨 패며 스트레스를 날려버리세요! 💪
