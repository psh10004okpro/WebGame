/**
 * MenuScene.js
 * 메인 메뉴를 표시하는 씬
 */

class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 배경
        this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

        // 배경 그라디언트 효과 (파티클로 구현)
        this.createBackgroundEffect();

        // 제목
        const title = this.add.text(width / 2, height / 3, '펀치킹', {
            fontSize: '80px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffd700',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 8
        });
        title.setOrigin(0.5);

        // 제목 애니메이션
        this.tweens.add({
            targets: title,
            scale: 1.05,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // 부제
        const subtitle = this.add.text(width / 2, height / 3 + 70, '샌드백을 때려 최강이 되어라!', {
            fontSize: '24px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffffff'
        });
        subtitle.setOrigin(0.5);

        // 시작 버튼
        const startButton = this.createButton(
            width / 2,
            height / 2 + 50,
            '게임 시작',
            () => this.startGame()
        );

        // 계속하기 버튼 (저장 데이터가 있으면 표시)
        const gameData = this.registry.get('gameData');
        if (gameData && gameData.currentStage > 1) {
            const continueButton = this.createButton(
                width / 2,
                height / 2 - 20,
                '계속하기',
                () => this.continueGame()
            );

            // 시작 버튼 위치 조정
            startButton.y = height / 2 + 50;
        }

        // 설정 버튼
        const settingsButton = this.createButton(
            width / 2,
            height / 2 + 120,
            '설정',
            () => this.openSettings()
        );

        // 오프라인 보상 표시
        this.showOfflineReward();

        // 버전 정보
        const version = this.add.text(width - 10, height - 10, 'v1.0.0', {
            fontSize: '16px',
            fontFamily: 'Arial, sans-serif',
            color: '#666666'
        });
        version.setOrigin(1, 1);
    }

    /**
     * 배경 효과 생성
     */
    createBackgroundEffect() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 별 파티클 효과
        for (let i = 0; i < 50; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const size = Phaser.Math.Between(1, 3);

            const star = this.add.circle(x, y, size, 0xffffff, 0.5);

            // 반짝임 애니메이션
            this.tweens.add({
                targets: star,
                alpha: 0.1,
                duration: Phaser.Math.Between(1000, 3000),
                yoyo: true,
                repeat: -1,
                delay: Phaser.Math.Between(0, 2000)
            });
        }
    }

    /**
     * 버튼 생성
     * @param {number} x - X 좌표
     * @param {number} y - Y 좌표
     * @param {string} text - 버튼 텍스트
     * @param {function} callback - 클릭 콜백
     * @returns {Phaser.GameObjects.Container} 버튼 컨테이너
     */
    createButton(x, y, text, callback) {
        const buttonWidth = 300;
        const buttonHeight = 60;

        // 버튼 배경
        const bg = this.add.rectangle(0, 0, buttonWidth, buttonHeight, 0xffd700);
        bg.setStrokeStyle(3, 0xffffff);

        // 버튼 텍스트
        const label = this.add.text(0, 0, text, {
            fontSize: '28px',
            fontFamily: 'Arial, sans-serif',
            color: '#000000',
            fontStyle: 'bold'
        });
        label.setOrigin(0.5);

        // 컨테이너
        const button = this.add.container(x, y, [bg, label]);
        button.setSize(buttonWidth, buttonHeight);
        button.setInteractive();

        // 호버 효과
        button.on('pointerover', () => {
            bg.setFillStyle(0xffed4e);
            this.tweens.add({
                targets: button,
                scale: 1.05,
                duration: 100
            });
        });

        button.on('pointerout', () => {
            bg.setFillStyle(0xffd700);
            this.tweens.add({
                targets: button,
                scale: 1.0,
                duration: 100
            });
        });

        // 클릭 효과
        button.on('pointerdown', () => {
            this.tweens.add({
                targets: button,
                scale: 0.95,
                duration: 50,
                yoyo: true,
                onComplete: callback
            });
        });

        return button;
    }

    /**
     * 게임 시작 (새 게임)
     */
    startGame() {
        // 새 게임 확인
        const gameData = this.registry.get('gameData');
        if (gameData && gameData.currentStage > 1) {
            // 경고 메시지
            const confirmed = confirm('새 게임을 시작하면 현재 진행 상황이 삭제됩니다. 계속하시겠습니까?');
            if (!confirmed) return;

            // 저장 데이터 삭제
            SaveManager.deleteSave();

            // 새 데이터 초기화
            const newData = SaveManager.getDefaultData();
            newData.enemyMaxHP = Formulas.calculateEnemyHP(newData.currentStage);
            newData.enemyCurrentHP = newData.enemyMaxHP;
            this.registry.set('gameData', newData);
        }

        // 게임 씬으로 전환
        this.scene.start('GameScene');
        this.scene.launch('UIScene');
    }

    /**
     * 계속하기
     */
    continueGame() {
        // 게임 씬으로 전환
        this.scene.start('GameScene');
        this.scene.launch('UIScene');
    }

    /**
     * 설정 열기
     */
    openSettings() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 설정 패널 배경
        const panel = this.add.rectangle(width / 2, height / 2, 500, 400, 0x2c3e50);
        panel.setStrokeStyle(3, 0xffffff);

        // 제목
        const title = this.add.text(width / 2, height / 2 - 150, '설정', {
            fontSize: '32px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffffff',
            fontStyle: 'bold'
        });
        title.setOrigin(0.5);

        // 저장 데이터 삭제 버튼
        const deleteButton = this.createButton(
            width / 2,
            height / 2 - 50,
            '저장 데이터 삭제',
            () => {
                const confirmed = confirm('정말로 모든 저장 데이터를 삭제하시겠습니까?');
                if (confirmed) {
                    SaveManager.deleteSave();
                    alert('저장 데이터가 삭제되었습니다.');
                    location.reload();
                }
            }
        );

        // 닫기 버튼
        const closeButton = this.createButton(
            width / 2,
            height / 2 + 120,
            '닫기',
            () => {
                panel.destroy();
                title.destroy();
                deleteButton.destroy();
                closeButton.destroy();
            }
        );
    }

    /**
     * 오프라인 보상 표시
     */
    showOfflineReward() {
        const gameData = this.registry.get('gameData');

        if (gameData && gameData.offlineReward) {
            const reward = gameData.offlineReward;
            const width = this.cameras.main.width;
            const height = this.cameras.main.height;

            // 보상 패널
            const panel = this.add.rectangle(width / 2, height / 2, 600, 300, 0x2c3e50);
            panel.setStrokeStyle(3, 0xffd700);

            // 제목
            const title = this.add.text(width / 2, height / 2 - 100, '오프라인 보상!', {
                fontSize: '36px',
                fontFamily: 'Arial, sans-serif',
                color: '#ffd700',
                fontStyle: 'bold'
            });
            title.setOrigin(0.5);

            // 시간 정보
            const timeText = this.add.text(
                width / 2,
                height / 2 - 30,
                `오프라인 시간: ${NumberFormatter.formatTime(reward.time)}`,
                {
                    fontSize: '24px',
                    fontFamily: 'Arial, sans-serif',
                    color: '#ffffff'
                }
            );
            timeText.setOrigin(0.5);

            // 골드 정보
            const goldText = this.add.text(
                width / 2,
                height / 2 + 20,
                `획득 골드: ${NumberFormatter.format(reward.gold)}`,
                {
                    fontSize: '28px',
                    fontFamily: 'Arial, sans-serif',
                    color: '#ffd700',
                    fontStyle: 'bold'
                }
            );
            goldText.setOrigin(0.5);

            // 확인 버튼
            const okButton = this.createButton(
                width / 2,
                height / 2 + 100,
                '확인',
                () => {
                    panel.destroy();
                    title.destroy();
                    timeText.destroy();
                    goldText.destroy();
                    okButton.destroy();
                }
            );

            // 보상 정보 제거
            delete gameData.offlineReward;
        }
    }
}

// 전역으로 사용 가능하도록 내보내기
window.MenuScene = MenuScene;
