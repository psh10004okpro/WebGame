/**
 * UpgradeScene.js
 * 업그레이드 패널을 표시하는 씬
 */

class UpgradeScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UpgradeScene' });
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 게임 데이터 가져오기
        this.gameData = this.registry.get('gameData');

        // 반투명 배경
        this.overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.6);
        this.overlay.setInteractive();

        // 업그레이드 패널
        const panelWidth = 600;
        const panelHeight = 500;
        this.panel = this.add.rectangle(width / 2, height / 2, panelWidth, panelHeight, 0x1a1a2e);
        this.panel.setStrokeStyle(3, 0xffd700);

        // 제목
        const title = this.add.text(width / 2, height / 2 - panelHeight / 2 + 40, '업그레이드', {
            fontSize: '32px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffd700',
            fontStyle: 'bold'
        });
        title.setOrigin(0.5);

        // 닫기 버튼
        const closeButton = this.createCloseButton();

        // 업그레이드 목록 생성
        this.createUpgradeList();

        // ESC 키로 닫기
        this.input.keyboard.on('keydown-ESC', () => {
            this.closePanel();
        });

        // U 키로 닫기
        this.input.keyboard.on('keydown-U', () => {
            this.closePanel();
        });
    }

    /**
     * 업그레이드 목록 생성
     */
    createUpgradeList() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const startY = height / 2 - 180;
        const spacing = 100;

        // 모든 업그레이드 가져오기
        const upgrades = UpgradeManager.getAllUpgrades(this.gameData);

        this.upgradeButtons = [];

        upgrades.forEach((upgrade, index) => {
            const y = startY + index * spacing;
            const button = this.createUpgradeButton(width / 2, y, upgrade);
            this.upgradeButtons.push(button);
        });
    }

    /**
     * 업그레이드 버튼 생성
     * @param {number} x - X 좌표
     * @param {number} y - Y 좌표
     * @param {object} upgrade - 업그레이드 정보
     * @returns {Phaser.GameObjects.Container} 업그레이드 버튼
     */
    createUpgradeButton(x, y, upgrade) {
        const buttonWidth = 550;
        const buttonHeight = 80;

        // 버튼 배경
        const bg = this.add.rectangle(0, 0, buttonWidth, buttonHeight, upgrade.canAfford ? 0x2c3e50 : 0x1a1a2e);
        bg.setStrokeStyle(2, upgrade.canAfford ? 0xffd700 : 0x666666);

        // 아이콘
        const icon = this.add.text(-240, 0, upgrade.icon, {
            fontSize: '40px'
        });
        icon.setOrigin(0.5);

        // 업그레이드 이름
        const name = this.add.text(-190, -20, upgrade.name, {
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffffff',
            fontStyle: 'bold'
        });

        // 업그레이드 설명
        const desc = this.add.text(-190, 5, upgrade.description, {
            fontSize: '14px',
            fontFamily: 'Arial, sans-serif',
            color: '#cccccc'
        });

        // 현재 레벨
        const levelText = this.add.text(-190, 25, `레벨: ${upgrade.currentLevel}`, {
            fontSize: '14px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffff00'
        });

        // 비용 및 구매 버튼
        let costText, buyButton;

        if (upgrade.isMaxLevel) {
            // 최대 레벨
            costText = this.add.text(150, 0, 'MAX', {
                fontSize: '24px',
                fontFamily: 'Arial, sans-serif',
                color: '#ffd700',
                fontStyle: 'bold'
            });
            costText.setOrigin(0.5);
        } else {
            // 비용
            costText = this.add.text(100, 0, `💰 ${NumberFormatter.format(upgrade.cost)}`, {
                fontSize: '18px',
                fontFamily: 'Arial, sans-serif',
                color: upgrade.canAfford ? '#ffd700' : '#999999'
            });
            costText.setOrigin(0, 0.5);

            // 구매 버튼
            const buyBg = this.add.rectangle(220, 0, 60, 40, upgrade.canAfford ? 0xffd700 : 0x666666);
            buyBg.setStrokeStyle(2, 0xffffff);

            const buyLabel = this.add.text(220, 0, '구매', {
                fontSize: '16px',
                fontFamily: 'Arial, sans-serif',
                color: '#000000',
                fontStyle: 'bold'
            });
            buyLabel.setOrigin(0.5);

            buyButton = this.add.container(0, 0, [buyBg, buyLabel]);
            buyButton.setSize(60, 40);
        }

        // 컨테이너
        const elements = [bg, icon, name, desc, levelText, costText];
        if (buyButton) {
            elements.push(buyButton);
        }

        const container = this.add.container(x, y, elements);
        container.setSize(buttonWidth, buttonHeight);
        container.setData('upgrade', upgrade);
        container.setData('bg', bg);
        container.setData('buyButton', buyButton);
        container.setData('costText', costText);
        container.setData('levelText', levelText);

        // 구매 가능한 경우 인터랙티브 설정
        if (!upgrade.isMaxLevel && buyButton) {
            buyButton.setInteractive();

            buyButton.on('pointerdown', () => {
                this.purchaseUpgrade(upgrade.id, container);
            });

            buyButton.on('pointerover', () => {
                if (upgrade.canAfford) {
                    const buyBg = buyButton.list[0];
                    buyBg.setFillStyle(0xffed4e);
                    this.tweens.add({
                        targets: buyButton,
                        scale: 1.1,
                        duration: 100
                    });
                }
            });

            buyButton.on('pointerout', () => {
                const buyBg = buyButton.list[0];
                buyBg.setFillStyle(upgrade.canAfford ? 0xffd700 : 0x666666);
                this.tweens.add({
                    targets: buyButton,
                    scale: 1.0,
                    duration: 100
                });
            });
        }

        return container;
    }

    /**
     * 업그레이드 구매
     * @param {string} upgradeId - 업그레이드 ID
     * @param {Phaser.GameObjects.Container} button - 버튼 컨테이너
     */
    purchaseUpgrade(upgradeId, button) {
        const result = UpgradeManager.purchaseUpgrade(upgradeId, this.gameData);

        if (result.success) {
            console.log(`업그레이드 구매 성공: ${upgradeId} -> 레벨 ${result.newLevel}`);

            // 업그레이드 목록 새로고침
            this.refreshUpgradeList();

            // 구매 효과
            this.showPurchaseEffect(button);

            // 저장
            SaveManager.save(this.gameData);
        } else {
            console.log(`업그레이드 구매 실패: ${upgradeId}`);
        }
    }

    /**
     * 구매 효과 표시
     * @param {Phaser.GameObjects.Container} button - 버튼 컨테이너
     */
    showPurchaseEffect(button) {
        // 플래시 효과
        const bg = button.getData('bg');
        const originalColor = bg.fillColor;

        bg.setFillStyle(0xffd700);
        this.tweens.add({
            targets: bg,
            alpha: 0.5,
            duration: 100,
            yoyo: true,
            onComplete: () => {
                bg.setFillStyle(originalColor);
                bg.setAlpha(1);
            }
        });

        // 파티클 효과
        const particles = this.add.particles(button.x, button.y, 'particle', {
            speed: { min: 50, max: 150 },
            angle: { min: 0, max: 360 },
            scale: { start: 1, end: 0 },
            lifespan: 500,
            tint: 0xffd700,
            quantity: 10
        });

        this.time.delayedCall(500, () => {
            particles.destroy();
        });

        // 파티클 텍스처 생성 (아직 없는 경우)
        if (!this.textures.exists('particle')) {
            const graphics = this.make.graphics({ x: 0, y: 0, add: false });
            graphics.fillStyle(0xffffff);
            graphics.fillCircle(4, 4, 4);
            graphics.generateTexture('particle', 8, 8);
            graphics.destroy();
        }
    }

    /**
     * 업그레이드 목록 새로고침
     */
    refreshUpgradeList() {
        // 기존 버튼 제거
        this.upgradeButtons.forEach(button => {
            button.destroy();
        });
        this.upgradeButtons = [];

        // 새로 생성
        this.createUpgradeList();
    }

    /**
     * 닫기 버튼 생성
     * @returns {Phaser.GameObjects.Container} 닫기 버튼
     */
    createCloseButton() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const x = width / 2 + 270;
        const y = height / 2 - 230;

        const bg = this.add.circle(0, 0, 20, 0xff0000);
        const label = this.add.text(0, 0, '✕', {
            fontSize: '24px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffffff',
            fontStyle: 'bold'
        });
        label.setOrigin(0.5);

        const button = this.add.container(x, y, [bg, label]);
        button.setSize(40, 40);
        button.setInteractive();

        button.on('pointerdown', () => {
            this.closePanel();
        });

        button.on('pointerover', () => {
            bg.setFillStyle(0xff4444);
            this.tweens.add({
                targets: button,
                scale: 1.1,
                duration: 100
            });
        });

        button.on('pointerout', () => {
            bg.setFillStyle(0xff0000);
            this.tweens.add({
                targets: button,
                scale: 1.0,
                duration: 100
            });
        });

        return button;
    }

    /**
     * 패널 닫기
     */
    closePanel() {
        this.scene.stop();
    }

    update() {
        // 업그레이드 버튼 상태 업데이트 (골드 변화 시)
        if (this.upgradeButtons && this.upgradeButtons.length > 0) {
            const upgrades = UpgradeManager.getAllUpgrades(this.gameData);

            this.upgradeButtons.forEach((button, index) => {
                if (!button || !button.active) return;

                const upgrade = upgrades[index];
                const bg = button.getData('bg');
                const buyButton = button.getData('buyButton');
                const costText = button.getData('costText');

                // 구매 가능 여부에 따라 색상 변경
                if (!upgrade.isMaxLevel) {
                    if (upgrade.canAfford) {
                        bg.setFillStyle(0x2c3e50);
                        bg.setStrokeStyle(2, 0xffd700);
                        costText.setColor('#ffd700');

                        if (buyButton) {
                            const buyBg = buyButton.list[0];
                            buyBg.setFillStyle(0xffd700);
                        }
                    } else {
                        bg.setFillStyle(0x1a1a2e);
                        bg.setStrokeStyle(2, 0x666666);
                        costText.setColor('#999999');

                        if (buyButton) {
                            const buyBg = buyButton.list[0];
                            buyBg.setFillStyle(0x666666);
                        }
                    }
                }
            });
        }
    }
}

// 전역으로 사용 가능하도록 내보내기
window.UpgradeScene = UpgradeScene;
