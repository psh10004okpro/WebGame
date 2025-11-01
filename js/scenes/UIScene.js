/**
 * UIScene.js
 * 게임 UI를 표시하는 씬 (상단바, 스킬 버튼, 통계 등)
 */

class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene' });
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 게임 데이터 가져오기
        this.gameData = this.registry.get('gameData');

        // 게임 씬 참조
        this.gameScene = this.scene.get('GameScene');

        // UI 요소 생성
        this.createTopBar();
        this.createSkillBar();
        this.createStatsPanel();
        this.createPrestigeButton();

        // 이벤트 리스너 설정
        this.setupEventListeners();

        // 업데이트
        this.events.on('update', this.updateUI, this);

        console.log('UIScene 시작');
    }

    /**
     * 상단 바 생성
     */
    createTopBar() {
        const width = this.cameras.main.width;

        // 배경
        const topBar = this.add.rectangle(width / 2, 30, width, 60, 0x000000, 0.7);

        // 골드 표시
        this.goldText = this.add.text(20, 15, '', {
            fontSize: '28px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffd700',
            fontStyle: 'bold'
        });

        this.goldIcon = this.add.text(20, 15, '💰', {
            fontSize: '28px'
        });

        // 스테이지 표시
        this.stageText = this.add.text(width / 2, 30, '', {
            fontSize: '24px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffffff',
            fontStyle: 'bold'
        });
        this.stageText.setOrigin(0.5);

        // 메뉴 버튼
        const menuButton = this.createButton(width - 80, 30, '☰', () => {
            this.openMenu();
        }, 60, 40);
    }

    /**
     * 스킬 바 생성
     */
    createSkillBar() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 배경
        const skillBar = this.add.rectangle(width / 2, height - 60, width, 120, 0x000000, 0.7);

        // 스킬 버튼들
        this.skillButtons = {};
        const skills = SkillManager.getAllSkills(this.gameData);
        const buttonSpacing = 100;
        const startX = width / 2 - (skills.length - 1) * buttonSpacing / 2;

        skills.forEach((skill, index) => {
            const x = startX + index * buttonSpacing;
            const y = height - 60;

            const button = this.createSkillButton(x, y, skill);
            this.skillButtons[skill.id] = button;
        });
    }

    /**
     * 스킬 버튼 생성
     * @param {number} x - X 좌표
     * @param {number} y - Y 좌표
     * @param {object} skill - 스킬 정보
     * @returns {Phaser.GameObjects.Container} 스킬 버튼
     */
    createSkillButton(x, y, skill) {
        const buttonSize = 80;

        // 버튼 배경
        const bg = this.add.rectangle(0, 0, buttonSize, buttonSize, skill.color);
        bg.setStrokeStyle(3, 0xffffff);

        // 스킬 아이콘
        const icon = this.add.text(0, -10, skill.icon, {
            fontSize: '32px'
        });
        icon.setOrigin(0.5);

        // 스킬 이름
        const name = this.add.text(0, 25, skill.name, {
            fontSize: '12px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffffff'
        });
        name.setOrigin(0.5);

        // 쿨다운 오버레이
        const cooldownOverlay = this.add.rectangle(0, 0, buttonSize, buttonSize, 0x000000, 0.7);
        cooldownOverlay.setVisible(false);

        // 쿨다운 텍스트
        const cooldownText = this.add.text(0, 0, '', {
            fontSize: '24px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffffff',
            fontStyle: 'bold'
        });
        cooldownText.setOrigin(0.5);
        cooldownText.setVisible(false);

        // 컨테이너
        const button = this.add.container(x, y, [bg, icon, name, cooldownOverlay, cooldownText]);
        button.setSize(buttonSize, buttonSize);
        button.setInteractive();

        // 클릭 이벤트
        button.on('pointerdown', () => {
            if (skill.isReady) {
                this.gameScene.useSkill(skill.id);
            }
        });

        // 호버 효과
        button.on('pointerover', () => {
            if (skill.isReady) {
                this.tweens.add({
                    targets: button,
                    scale: 1.1,
                    duration: 100
                });
            }
        });

        button.on('pointerout', () => {
            this.tweens.add({
                targets: button,
                scale: 1.0,
                duration: 100
            });
        });

        // 버튼에 데이터 저장
        button.setData('skill', skill);
        button.setData('bg', bg);
        button.setData('cooldownOverlay', cooldownOverlay);
        button.setData('cooldownText', cooldownText);

        return button;
    }

    /**
     * 통계 패널 생성
     */
    createStatsPanel() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 배경
        const panel = this.add.rectangle(width - 150, 150, 280, 200, 0x000000, 0.7);

        // 통계 텍스트
        this.statsText = this.add.text(width - 280, 70, '', {
            fontSize: '16px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffffff',
            lineSpacing: 5
        });

        // 업그레이드 버튼
        const upgradeButton = this.createButton(
            width - 150,
            240,
            '업그레이드 (U)',
            () => this.gameScene.openUpgradePanel(),
            200,
            40
        );
    }

    /**
     * 프레스티지 버튼 생성
     */
    createPrestigeButton() {
        const width = this.cameras.main.width;

        this.prestigeButton = this.createButton(
            width - 150,
            310,
            '프레스티지',
            () => this.openPrestigeConfirm(),
            200,
            50
        );

        this.prestigeButton.setVisible(false);
    }

    /**
     * 버튼 생성
     * @param {number} x - X 좌표
     * @param {number} y - Y 좌표
     * @param {string} text - 버튼 텍스트
     * @param {function} callback - 클릭 콜백
     * @param {number} width - 너비
     * @param {number} height - 높이
     * @returns {Phaser.GameObjects.Container} 버튼
     */
    createButton(x, y, text, callback, width = 100, height = 50) {
        const bg = this.add.rectangle(0, 0, width, height, 0xffd700);
        bg.setStrokeStyle(2, 0xffffff);

        const label = this.add.text(0, 0, text, {
            fontSize: '18px',
            fontFamily: 'Arial, sans-serif',
            color: '#000000',
            fontStyle: 'bold'
        });
        label.setOrigin(0.5);

        const button = this.add.container(x, y, [bg, label]);
        button.setSize(width, height);
        button.setInteractive();

        button.on('pointerdown', () => {
            this.tweens.add({
                targets: button,
                scale: 0.95,
                duration: 50,
                yoyo: true,
                onComplete: callback
            });
        });

        button.on('pointerover', () => {
            bg.setFillStyle(0xffed4e);
        });

        button.on('pointerout', () => {
            bg.setFillStyle(0xffd700);
        });

        return button;
    }

    /**
     * 이벤트 리스너 설정
     */
    setupEventListeners() {
        // GameScene 이벤트
        this.gameScene.events.on('enemy-hp-changed', this.updateHealthBar, this);
        this.gameScene.events.on('enemy-defeated', this.onEnemyDefeated, this);
        this.gameScene.events.on('skill-used', this.onSkillUsed, this);
        this.gameScene.events.on('prestige-available', this.onPrestigeAvailable, this);
    }

    /**
     * UI 업데이트
     */
    updateUI() {
        // 골드 업데이트
        this.goldText.setText(`  ${NumberFormatter.format(this.gameData.gold)}`);

        // 스테이지 업데이트
        this.stageText.setText(`스테이지 ${this.gameData.currentStage}`);

        // 통계 업데이트
        this.updateStats();

        // 스킬 쿨다운 업데이트
        this.updateSkillButtons();

        // 체력바 업데이트
        this.updateHealthBar();
    }

    /**
     * 통계 업데이트
     */
    updateStats() {
        const dps = this.calculateDPS();
        const gps = this.calculateGPS();

        const stats = [
            `총 클릭: ${NumberFormatter.formatShort(this.gameData.stats.totalClicks)}`,
            `총 골드: ${NumberFormatter.format(this.gameData.stats.totalGoldEarned)}`,
            `DPS: ${NumberFormatter.format(dps)}`,
            `GPS: ${NumberFormatter.format(gps)}`,
            `최고 스테이지: ${this.gameData.stats.highestStage}`,
            `플레이 시간: ${NumberFormatter.formatTime(this.gameData.stats.playTime)}`
        ];

        this.statsText.setText(stats.join('\n'));
    }

    /**
     * DPS 계산
     * @returns {number} 초당 데미지
     */
    calculateDPS() {
        const autoClicks = Formulas.calculateAutoClicksPerSecond(this.gameData.upgrades.autoClicker);
        if (autoClicks <= 0) return 0;

        const prestigeBonus = Formulas.calculatePrestigeBonus(this.gameData.prestigePoints);
        const critChance = Formulas.calculateCritChance(this.gameData.upgrades.critChance);
        const critMultiplier = Formulas.calculateCritMultiplier(this.gameData.upgrades.critMultiplier);

        const baseDamage = Formulas.calculateTotalDamage(
            this.gameData.clickPower,
            this.gameData.upgrades.punchPower,
            prestigeBonus,
            false,
            1
        );

        return Formulas.calculateDPS(baseDamage, autoClicks, critChance, critMultiplier);
    }

    /**
     * GPS (초당 골드) 계산
     * @returns {number} 초당 골드
     */
    calculateGPS() {
        const dps = this.calculateDPS();
        if (dps <= 0) return 0;

        const enemyHP = Formulas.calculateEnemyHP(this.gameData.currentStage);
        const goldReward = Formulas.calculateGoldReward(this.gameData.currentStage);

        return Formulas.calculateGoldPerSecond(dps, enemyHP, goldReward);
    }

    /**
     * 스킬 버튼 업데이트
     */
    updateSkillButtons() {
        const skills = SkillManager.getAllSkills(this.gameData);

        skills.forEach(skill => {
            const button = this.skillButtons[skill.id];
            if (!button) return;

            const bg = button.getData('bg');
            const cooldownOverlay = button.getData('cooldownOverlay');
            const cooldownText = button.getData('cooldownText');

            if (skill.isReady) {
                // 사용 가능
                cooldownOverlay.setVisible(false);
                cooldownText.setVisible(false);
                bg.setAlpha(1.0);

                // 글로우 효과
                if (!bg.getData('glowing')) {
                    bg.setData('glowing', true);
                    this.tweens.add({
                        targets: bg,
                        alpha: 0.8,
                        duration: 500,
                        yoyo: true,
                        repeat: -1
                    });
                }
            } else {
                // 쿨다운 중
                cooldownOverlay.setVisible(true);
                cooldownText.setVisible(true);
                cooldownText.setText(Math.ceil(skill.remainingCooldown));
                bg.setAlpha(0.5);
                bg.setData('glowing', false);
                this.tweens.killTweensOf(bg);
            }
        });
    }

    /**
     * 체력바 업데이트
     */
    updateHealthBar() {
        if (!this.healthBar) {
            this.createHealthBar();
        }

        const hpPercent = Formulas.getHealthPercentage(
            this.gameData.enemyCurrentHP,
            this.gameData.enemyMaxHP
        );

        // 체력바 너비 업데이트
        this.healthBarFill.width = 300 * hpPercent;

        // 체력 텍스트 업데이트
        this.healthBarText.setText(
            `${NumberFormatter.format(this.gameData.enemyCurrentHP)} / ${NumberFormatter.format(this.gameData.enemyMaxHP)}`
        );

        // 체력바 색상 변경
        if (hpPercent > 0.5) {
            this.healthBarFill.setFillStyle(0x00ff00);
        } else if (hpPercent > 0.25) {
            this.healthBarFill.setFillStyle(0xffff00);
        } else {
            this.healthBarFill.setFillStyle(0xff0000);
        }
    }

    /**
     * 체력바 생성
     */
    createHealthBar() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 체력바 배경
        const barWidth = 300;
        const barHeight = 20;
        const barX = width / 2 - barWidth / 2;
        const barY = height / 2 - 150;

        this.healthBarBg = this.add.rectangle(
            barX + barWidth / 2,
            barY,
            barWidth,
            barHeight,
            0x333333
        );
        this.healthBarBg.setStrokeStyle(2, 0xffffff);

        // 체력바 채우기
        this.healthBarFill = this.add.rectangle(
            barX,
            barY,
            barWidth,
            barHeight,
            0x00ff00
        );
        this.healthBarFill.setOrigin(0, 0.5);

        // 체력 텍스트
        this.healthBarText = this.add.text(width / 2, barY, '', {
            fontSize: '16px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 3
        });
        this.healthBarText.setOrigin(0.5);
    }

    /**
     * 적 처치 이벤트 처리
     * @param {object} data - 이벤트 데이터
     */
    onEnemyDefeated(data) {
        console.log('적 처치:', data);
    }

    /**
     * 스킬 사용 이벤트 처리
     * @param {object} data - 이벤트 데이터
     */
    onSkillUsed(data) {
        console.log('스킬 사용:', data);
    }

    /**
     * 프레스티지 가능 이벤트 처리
     */
    onPrestigeAvailable() {
        this.prestigeButton.setVisible(true);

        // 깜빡임 효과
        this.tweens.add({
            targets: this.prestigeButton,
            alpha: 0.5,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }

    /**
     * 메뉴 열기
     */
    openMenu() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 반투명 배경
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);
        overlay.setInteractive();

        // 메뉴 패널
        const panel = this.add.rectangle(width / 2, height / 2, 400, 500, 0x2c3e50);
        panel.setStrokeStyle(3, 0xffffff);

        // 제목
        const title = this.add.text(width / 2, height / 2 - 200, '메뉴', {
            fontSize: '32px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffffff',
            fontStyle: 'bold'
        });
        title.setOrigin(0.5);

        // 계속하기 버튼
        const resumeButton = this.createButton(
            width / 2,
            height / 2 - 100,
            '계속하기',
            () => {
                overlay.destroy();
                panel.destroy();
                title.destroy();
                resumeButton.destroy();
                saveButton.destroy();
                mainMenuButton.destroy();
            }
        );

        // 저장하기 버튼
        const saveButton = this.createButton(
            width / 2,
            height / 2,
            '저장하기',
            () => {
                SaveManager.save(this.gameData);
                alert('게임이 저장되었습니다!');
            }
        );

        // 메인 메뉴 버튼
        const mainMenuButton = this.createButton(
            width / 2,
            height / 2 + 100,
            '메인 메뉴',
            () => {
                const confirmed = confirm('메인 메뉴로 돌아가시겠습니까?');
                if (confirmed) {
                    SaveManager.save(this.gameData);
                    this.scene.stop('GameScene');
                    this.scene.stop('UIScene');
                    this.scene.start('MenuScene');
                }
            }
        );
    }

    /**
     * 프레스티지 확인 팝업
     */
    openPrestigeConfirm() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const prestigePoints = Formulas.calculatePrestigePoints(this.gameData.currentStage);

        // 반투명 배경
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);
        overlay.setInteractive();

        // 패널
        const panel = this.add.rectangle(width / 2, height / 2, 500, 400, 0x2c3e50);
        panel.setStrokeStyle(3, 0xffd700);

        // 제목
        const title = this.add.text(width / 2, height / 2 - 150, '프레스티지', {
            fontSize: '36px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffd700',
            fontStyle: 'bold'
        });
        title.setOrigin(0.5);

        // 설명
        const desc = this.add.text(
            width / 2,
            height / 2 - 80,
            `획득 포인트: ${prestigePoints}\n` +
            `보너스: +${(prestigePoints * 10).toFixed(1)}% 데미지\n\n` +
            `모든 골드와 업그레이드가 초기화됩니다.\n` +
            `프레스티지를 진행하시겠습니까?`,
            {
                fontSize: '20px',
                fontFamily: 'Arial, sans-serif',
                color: '#ffffff',
                align: 'center'
            }
        );
        desc.setOrigin(0.5);

        // 확인 버튼
        const confirmButton = this.createButton(
            width / 2 - 80,
            height / 2 + 120,
            '확인',
            () => {
                this.performPrestige(prestigePoints);
                overlay.destroy();
                panel.destroy();
                title.destroy();
                desc.destroy();
                confirmButton.destroy();
                cancelButton.destroy();
            },
            140,
            50
        );

        // 취소 버튼
        const cancelButton = this.createButton(
            width / 2 + 80,
            height / 2 + 120,
            '취소',
            () => {
                overlay.destroy();
                panel.destroy();
                title.destroy();
                desc.destroy();
                confirmButton.destroy();
                cancelButton.destroy();
            },
            140,
            50
        );
    }

    /**
     * 프레스티지 실행
     * @param {number} points - 획득할 포인트
     */
    performPrestige(points) {
        // 포인트 추가
        this.gameData.prestigePoints += points;
        this.gameData.prestigeCount++;

        // 게임 리셋
        this.gameData.gold = 0;
        this.gameData.currentStage = 1;
        this.gameData.upgrades = {
            punchPower: 0,
            autoClicker: 0,
            critChance: 0,
            critMultiplier: 0
        };

        // 적 리셋
        this.gameData.enemyMaxHP = Formulas.calculateEnemyHP(1);
        this.gameData.enemyCurrentHP = this.gameData.enemyMaxHP;

        // 스킬 쿨다운 리셋
        SkillManager.resetAllCooldowns(this.gameData);

        // 버프 리셋
        this.gameData.activeBuffs.comboRush = 0;
        this.gameData.activeBuffs.goldRush = 0;

        // 저장
        SaveManager.save(this.gameData);

        // 프레스티지 버튼 숨기기
        this.prestigeButton.setVisible(false);

        alert(`프레스티지 완료!\n${points} 포인트 획득!`);
    }
}

// 전역으로 사용 가능하도록 내보내기
window.UIScene = UIScene;
