/**
 * main.js
 * Phaser 게임 설정 및 초기화
 */

// Phaser 게임 설정
const config = {
    type: Phaser.AUTO,
    width: 1024,
    height: 768,
    parent: 'game-container',
    backgroundColor: '#0f0f1e',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [
        BootScene,
        MenuScene,
        GameScene,
        UIScene,
        UpgradeScene
    ],
    // 터치 및 마우스 입력 설정
    input: {
        activePointers: 3  // 멀티터치 지원
    },
    // 렌더링 설정
    render: {
        pixelArt: false,
        antialias: true,
        roundPixels: true
    },
    // 오디오 설정
    audio: {
        disableWebAudio: false
    }
};

// 게임 인스턴스 생성
const game = new Phaser.Game(config);

// 전역 게임 객체로 접근 가능하도록
window.game = game;

// 개발자 콘솔 명령어 (디버깅용)
window.addGold = (amount) => {
    const gameData = game.registry.get('gameData');
    if (gameData) {
        gameData.gold += amount;
        console.log(`${amount} 골드 추가됨. 현재 골드: ${gameData.gold}`);
    }
};

window.setStage = (stage) => {
    const gameData = game.registry.get('gameData');
    if (gameData) {
        gameData.currentStage = stage;
        gameData.enemyMaxHP = Formulas.calculateEnemyHP(stage);
        gameData.enemyCurrentHP = gameData.enemyMaxHP;
        console.log(`스테이지 ${stage}(으)로 설정됨`);
    }
};

window.resetSave = () => {
    SaveManager.deleteSave();
    console.log('저장 데이터가 삭제되었습니다. 페이지를 새로고침하세요.');
    location.reload();
};

window.addPrestigePoints = (points) => {
    const gameData = game.registry.get('gameData');
    if (gameData) {
        gameData.prestigePoints += points;
        console.log(`${points} 프레스티지 포인트 추가됨. 현재: ${gameData.prestigePoints}`);
    }
};

window.maxUpgrade = (upgradeId) => {
    const gameData = game.registry.get('gameData');
    if (gameData) {
        const upgrade = UpgradeManager.UPGRADES[upgradeId];
        if (upgrade) {
            const targetLevel = Math.min(upgrade.maxLevel, 100);
            gameData.upgrades[upgradeId] = targetLevel;
            console.log(`${upgrade.name} 업그레이드를 레벨 ${targetLevel}(으)로 설정했습니다.`);
        } else {
            console.log('잘못된 업그레이드 ID:', upgradeId);
            console.log('사용 가능한 ID:', Object.keys(UpgradeManager.UPGRADES));
        }
    }
};

window.resetCooldowns = () => {
    const gameData = game.registry.get('gameData');
    if (gameData) {
        SkillManager.resetAllCooldowns(gameData);
        console.log('모든 스킬 쿨다운이 초기화되었습니다.');
    }
};

window.showGameData = () => {
    const gameData = game.registry.get('gameData');
    if (gameData) {
        console.log('=== 게임 데이터 ===');
        console.log('골드:', gameData.gold);
        console.log('스테이지:', gameData.currentStage);
        console.log('업그레이드:', gameData.upgrades);
        console.log('프레스티지 포인트:', gameData.prestigePoints);
        console.log('통계:', gameData.stats);
    }
};

// 콘솔에 사용 가능한 명령어 표시
console.log(`
%c펀치킹 클릭커 게임
%c개발자 콘솔 명령어:
- addGold(amount) : 골드 추가
- setStage(stage) : 스테이지 설정
- addPrestigePoints(points) : 프레스티지 포인트 추가
- maxUpgrade(upgradeId) : 업그레이드 최대 레벨 설정
  * 사용 가능한 ID: punchPower, autoClicker, critChance, critMultiplier
- resetCooldowns() : 스킬 쿨다운 초기화
- showGameData() : 게임 데이터 표시
- resetSave() : 저장 데이터 삭제 (페이지 새로고침)

예제:
  addGold(10000)
  setStage(50)
  maxUpgrade('punchPower')
`,
'color: #ffd700; font-size: 24px; font-weight: bold;',
'color: #ffffff; font-size: 14px;'
);

// 성능 모니터링 (선택사항)
if (typeof window.performance !== 'undefined') {
    console.log('게임 로딩 시간:', Math.round(window.performance.now()), 'ms');
}

// 모바일 환경 감지
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
if (isMobile) {
    console.log('모바일 환경 감지됨');

    // 모바일 최적화 설정
    game.scale.lockOrientation('portrait');

    // 터치 스크롤 방지
    document.body.addEventListener('touchmove', (e) => {
        e.preventDefault();
    }, { passive: false });
}

// 화면 크기 변경 이벤트
window.addEventListener('resize', () => {
    game.scale.refresh();
});

// 페이지 가시성 API (탭 전환 감지)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // 페이지가 숨겨졌을 때 (탭 전환, 최소화 등)
        const gameData = game.registry.get('gameData');
        if (gameData) {
            SaveManager.save(gameData);
            console.log('페이지 숨김 감지, 자동 저장 완료');
        }
    } else {
        // 페이지가 다시 보일 때
        console.log('페이지 다시 보임');
    }
});

// 에러 핸들러
window.addEventListener('error', (event) => {
    console.error('게임 에러:', event.error);

    // 치명적인 에러의 경우 저장
    const gameData = game.registry.get('gameData');
    if (gameData) {
        SaveManager.save(gameData);
    }
});

// 페이지 언로드 전 저장 (beforeunload 이벤트는 BootScene에서도 처리)
window.addEventListener('pagehide', () => {
    const gameData = game.registry.get('gameData');
    if (gameData) {
        SaveManager.save(gameData);
    }
});

console.log('게임 초기화 완료!');
