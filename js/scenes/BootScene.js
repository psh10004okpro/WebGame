/**
 * BootScene.js
 * 게임 초기화 및 리소스 로딩을 담당하는 씬
 */

class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // 로딩 화면 생성
        this.createLoadingScreen();

        // 이미지 리소스는 나중에 추가 가능 (현재는 도형으로 대체)
        // this.load.image('sandbag', 'assets/images/sandbag.png');
        // this.load.image('background', 'assets/images/background.png');

        // 로딩 진행률 표시
        this.load.on('progress', (value) => {
            this.updateLoadingProgress(value);
        });

        this.load.on('complete', () => {
            console.log('리소스 로딩 완료');
        });
    }

    create() {
        // 로딩 화면 숨기기
        this.hideLoadingScreen();

        // 게임 데이터 초기화
        this.initGameData();

        // 메뉴 씬으로 전환
        this.time.delayedCall(500, () => {
            this.scene.start('MenuScene');
        });
    }

    /**
     * 로딩 화면 생성
     */
    createLoadingScreen() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 배경
        this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

        // 제목
        const title = this.add.text(width / 2, height / 2 - 100, '펀치킹', {
            fontSize: '64px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffd700',
            fontStyle: 'bold'
        });
        title.setOrigin(0.5);

        // 로딩 바 배경
        const barWidth = 400;
        const barHeight = 30;
        const barX = width / 2 - barWidth / 2;
        const barY = height / 2;

        this.loadingBarBg = this.add.rectangle(
            barX + barWidth / 2,
            barY,
            barWidth,
            barHeight,
            0x333333
        );

        // 로딩 바
        this.loadingBar = this.add.rectangle(
            barX,
            barY,
            0,
            barHeight,
            0xffd700
        );
        this.loadingBar.setOrigin(0, 0.5);

        // 로딩 텍스트
        this.loadingText = this.add.text(width / 2, barY + 50, '로딩 중... 0%', {
            fontSize: '24px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffffff'
        });
        this.loadingText.setOrigin(0.5);

        // 펄스 애니메이션
        this.tweens.add({
            targets: title,
            alpha: 0.7,
            duration: 1000,
            yoyo: true,
            repeat: -1
        });
    }

    /**
     * 로딩 진행률 업데이트
     * @param {number} value - 진행률 (0~1)
     */
    updateLoadingProgress(value) {
        const barWidth = 400;
        this.loadingBar.width = barWidth * value;
        this.loadingText.setText(`로딩 중... ${Math.floor(value * 100)}%`);

        // HTML 로딩 바도 업데이트
        const htmlProgress = document.querySelector('.loading-progress');
        if (htmlProgress) {
            htmlProgress.style.width = (value * 100) + '%';
        }
    }

    /**
     * 로딩 화면 숨기기
     */
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    }

    /**
     * 게임 데이터 초기화
     */
    initGameData() {
        // 게임 데이터 로드
        const savedData = SaveManager.load();

        // 오프라인 진행 계산
        const offlineProgress = SaveManager.calculateOfflineProgress(savedData);

        if (offlineProgress.offlineTime > 60) {
            // 1분 이상 오프라인이었으면 골드 추가
            savedData.gold += offlineProgress.offlineGold;

            // 오프라인 보상 메시지 저장 (MenuScene에서 표시)
            savedData.offlineReward = {
                gold: offlineProgress.offlineGold,
                time: offlineProgress.offlineTime
            };

            console.log(`오프라인 보상: ${offlineProgress.offlineGold} 골드 (${offlineProgress.offlineTime}초)`);
        }

        // 적 상태 초기화 (첫 실행 또는 적 체력이 0인 경우)
        if (savedData.enemyMaxHP === 0 || savedData.enemyCurrentHP <= 0) {
            savedData.enemyMaxHP = Formulas.calculateEnemyHP(savedData.currentStage);
            savedData.enemyCurrentHP = savedData.enemyMaxHP;
        }

        // 전역 게임 데이터로 저장
        this.registry.set('gameData', savedData);

        // 자동 저장 시작
        const autoSaveId = SaveManager.startAutoSave(() => {
            const gameData = this.registry.get('gameData');
            SaveManager.save(gameData);
        });
        this.registry.set('autoSaveId', autoSaveId);

        // 창 닫기 전 저장
        window.addEventListener('beforeunload', () => {
            const gameData = this.registry.get('gameData');
            SaveManager.save(gameData);
        });

        console.log('게임 데이터 초기화 완료');
    }
}

// 전역으로 사용 가능하도록 내보내기
window.BootScene = BootScene;
