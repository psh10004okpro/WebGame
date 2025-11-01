/**
 * GameScene.js
 * 메인 게임플레이를 담당하는 씬
 */

class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.autoClickTimer = 0;
        this.damageNumbersPool = [];
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 게임 데이터 가져오기
        this.gameData = this.registry.get('gameData');

        // 배경 생성
        this.createBackground();

        // 샌드백 생성
        this.createSandbag();

        // 데미지 넘버 풀 생성
        this.createDamageNumberPool();

        // 파티클 시스템 생성
        this.createParticleSystems();

        // 입력 설정
        this.setupInput();

        // 업그레이드 씬 열기
        this.input.keyboard.on('keydown-U', () => {
            this.openUpgradePanel();
        });

        console.log('GameScene 시작');
    }

    update(time, delta) {
        const deltaSeconds = delta / 1000;

        // 자동 클릭 처리
        this.handleAutoClick(deltaSeconds);

        // 스킬 쿨다운 업데이트
        SkillManager.updateCooldowns(this.gameData, deltaSeconds);

        // 버프 지속시간 업데이트
        SkillManager.updateBuffs(this.gameData, deltaSeconds);

        // 플레이 시간 업데이트
        this.gameData.stats.playTime += deltaSeconds;

        // 샌드백 애니메이션 업데이트
        this.updateSandbagAnimation(deltaSeconds);
    }

    /**
     * 배경 생성
     */
    createBackground() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 배경색
        this.add.rectangle(width / 2, height / 2, width, height, 0x16213e);

        // 격자 패턴
        const graphics = this.add.graphics();
        graphics.lineStyle(1, 0x1a2a4e, 0.5);

        const gridSize = 50;
        for (let x = 0; x < width; x += gridSize) {
            graphics.lineBetween(x, 0, x, height);
        }
        for (let y = 0; y < height; y += gridSize) {
            graphics.lineBetween(0, y, width, y);
        }

        // 빛나는 원 (배경 장식)
        const circle = this.add.circle(width / 2, height / 2, 150, 0xffd700, 0.05);
        this.tweens.add({
            targets: circle,
            scale: 1.2,
            alpha: 0.02,
            duration: 2000,
            yoyo: true,
            repeat: -1
        });
    }

    /**
     * 샌드백 생성
     */
    createSandbag() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 샌드백 컨테이너
        this.sandbag = this.add.container(width / 2, height / 2 - 50);

        // 샌드백 체인
        const chain = this.add.rectangle(0, -120, 10, 100, 0x666666);
        this.sandbag.add(chain);

        // 샌드백 본체 (캡슐 모양)
        const bodyWidth = 100;
        const bodyHeight = 150;

        const body = this.add.rectangle(0, 0, bodyWidth, bodyHeight, 0x8b4513);
        body.setStrokeStyle(3, 0x654321);
        this.sandbag.add(body);

        // 샌드백 상단 캡
        const topCap = this.add.circle(0, -bodyHeight / 2, bodyWidth / 2, 0x654321);
        this.sandbag.add(topCap);

        // 샌드백 하단 캡
        const bottomCap = this.add.circle(0, bodyHeight / 2, bodyWidth / 2, 0x654321);
        this.sandbag.add(bottomCap);

        // 샌드백 띠 장식
        for (let i = -1; i <= 1; i++) {
            const stripe = this.add.rectangle(0, i * 50, bodyWidth + 10, 8, 0x654321);
            this.sandbag.add(stripe);
        }

        // 클릭 가능 영역 설정
        const hitArea = new Phaser.Geom.Circle(0, 0, 80);
        this.sandbag.setInteractive(hitArea, Phaser.Geom.Circle.Contains);

        // 클릭 이벤트
        this.sandbag.on('pointerdown', (pointer) => {
            this.onSandbagClick(pointer);
        });

        // 호버 효과
        this.sandbag.on('pointerover', () => {
            this.sandbag.setScale(1.05);
        });

        this.sandbag.on('pointerout', () => {
            this.sandbag.setScale(1.0);
        });

        // 샌드백 흔들림 초기값
        this.sandbagSwing = 0;
        this.sandbagSwingSpeed = 0;
    }

    /**
     * 샌드백 클릭 처리
     * @param {Phaser.Input.Pointer} pointer - 포인터 객체
     */
    onSandbagClick(pointer) {
        // 데미지 계산
        const damage = this.calculateClickDamage();

        // 적에게 데미지 적용
        this.dealDamage(damage.total, damage.isCrit);

        // 시각 효과
        this.showClickEffect(pointer.x, pointer.y, damage.total, damage.isCrit);

        // 샌드백 흔들림
        this.sandbagSwingSpeed += damage.isCrit ? 15 : 10;

        // 통계 업데이트
        this.gameData.stats.totalClicks++;
        this.gameData.stats.totalDamageDealt += damage.total;

        // 화면 쉐이크 (크리티컬 시)
        if (damage.isCrit) {
            this.cameras.main.shake(100, 0.01);
        }

        // UIScene에 이벤트 전송
        this.events.emit('damage-dealt', damage);
    }

    /**
     * 클릭 데미지 계산
     * @returns {object} {total: number, base: number, isCrit: boolean}
     */
    calculateClickDamage() {
        const prestigeBonus = Formulas.calculatePrestigeBonus(this.gameData.prestigePoints);
        const critChance = Formulas.calculateCritChance(this.gameData.upgrades.critChance);
        const critMultiplier = Formulas.calculateCritMultiplier(this.gameData.upgrades.critMultiplier);
        const isCrit = Formulas.rollCritical(critChance);

        let damage = Formulas.calculateTotalDamage(
            this.gameData.clickPower,
            this.gameData.upgrades.punchPower,
            prestigeBonus,
            isCrit,
            critMultiplier
        );

        // 콤보 러쉬 버프 적용
        if (SkillManager.isBuffActive(this.gameData, 'comboRush')) {
            damage *= SkillManager.getBuffMultiplier(this.gameData, 'comboRush');
        }

        return {
            total: damage,
            base: damage / (isCrit ? critMultiplier : 1),
            isCrit: isCrit
        };
    }

    /**
     * 데미지 처리
     * @param {number} damage - 데미지량
     * @param {boolean} isCrit - 크리티컬 여부
     */
    dealDamage(damage, isCrit) {
        this.gameData.enemyCurrentHP -= damage;

        // 적 처치 확인
        if (this.gameData.enemyCurrentHP <= 0) {
            this.defeatEnemy();
        }

        // UIScene에 이벤트 전송
        this.events.emit('enemy-hp-changed', {
            current: this.gameData.enemyCurrentHP,
            max: this.gameData.enemyMaxHP
        });
    }

    /**
     * 적 처치
     */
    defeatEnemy() {
        // 골드 보상
        let goldReward = Formulas.calculateGoldReward(this.gameData.currentStage);

        // 골드 러쉬 버프 적용
        if (SkillManager.isBuffActive(this.gameData, 'goldRush')) {
            goldReward *= SkillManager.getBuffMultiplier(this.gameData, 'goldRush');
        }

        this.gameData.gold += goldReward;
        this.gameData.stats.totalGoldEarned += goldReward;

        // 스테이지 증가
        this.gameData.currentStage++;

        // 최고 스테이지 기록
        if (this.gameData.currentStage > this.gameData.stats.highestStage) {
            this.gameData.stats.highestStage = this.gameData.currentStage;
        }

        // 다음 적 생성
        this.gameData.enemyMaxHP = Formulas.calculateEnemyHP(this.gameData.currentStage);
        this.gameData.enemyCurrentHP = this.gameData.enemyMaxHP;

        // 승리 효과
        this.showVictoryEffect(goldReward);

        // UIScene에 이벤트 전송
        this.events.emit('enemy-defeated', {
            stage: this.gameData.currentStage,
            goldReward: goldReward
        });

        // 프레스티지 가능 여부 확인
        if (this.gameData.currentStage >= Formulas.BALANCE.PRESTIGE_THRESHOLD) {
            this.events.emit('prestige-available');
        }
    }

    /**
     * 클릭 효과 표시
     * @param {number} x - X 좌표
     * @param {number} y - Y 좌표
     * @param {number} damage - 데미지
     * @param {boolean} isCrit - 크리티컬 여부
     */
    showClickEffect(x, y, damage, isCrit) {
        // 데미지 넘버 표시
        const damageText = this.getDamageNumber();
        damageText.setText(NumberFormatter.format(damage));
        damageText.setPosition(x, y);
        damageText.setAlpha(1);
        damageText.setScale(isCrit ? 1.5 : 1.0);
        damageText.setStyle({
            fontSize: isCrit ? '48px' : '32px',
            color: isCrit ? '#ffff00' : '#ffffff',
            stroke: isCrit ? '#ff0000' : '#000000',
            strokeThickness: isCrit ? 6 : 4
        });

        // 데미지 넘버 애니메이션
        this.tweens.add({
            targets: damageText,
            y: y - 100,
            alpha: 0,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => {
                this.returnDamageNumber(damageText);
            }
        });

        // 파티클 효과
        const color = isCrit ? 0xffff00 : 0xffffff;
        this.hitParticles.setTint(color);
        this.hitParticles.emitParticleAt(x, y, isCrit ? 20 : 10);
    }

    /**
     * 승리 효과 표시
     * @param {number} goldReward - 골드 보상
     */
    showVictoryEffect(goldReward) {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 화면 플래시
        this.cameras.main.flash(300, 255, 215, 0);

        // 방사형 파티클
        this.victoryParticles.emitParticleAt(width / 2, height / 2 - 50, 50);

        // 골드 획득 텍스트
        const goldText = this.add.text(
            width / 2,
            height / 2 + 100,
            `+${NumberFormatter.format(goldReward)} 골드!`,
            {
                fontSize: '36px',
                fontFamily: 'Arial, sans-serif',
                color: '#ffd700',
                fontStyle: 'bold',
                stroke: '#000000',
                strokeThickness: 6
            }
        );
        goldText.setOrigin(0.5);

        this.tweens.add({
            targets: goldText,
            y: height / 2 + 50,
            alpha: 0,
            scale: 1.5,
            duration: 1500,
            ease: 'Power2',
            onComplete: () => {
                goldText.destroy();
            }
        });
    }

    /**
     * 자동 클릭 처리
     * @param {number} deltaSeconds - 경과 시간 (초)
     */
    handleAutoClick(deltaSeconds) {
        const autoClicks = Formulas.calculateAutoClicksPerSecond(this.gameData.upgrades.autoClicker);

        if (autoClicks <= 0) return;

        this.autoClickTimer += deltaSeconds;
        const clickInterval = 1.0 / autoClicks;

        while (this.autoClickTimer >= clickInterval) {
            this.autoClickTimer -= clickInterval;

            // 자동 클릭 실행
            const damage = this.calculateClickDamage();
            this.dealDamage(damage.total, damage.isCrit);

            // 간단한 시각 효과
            const width = this.cameras.main.width;
            const height = this.cameras.main.height;
            this.showClickEffect(
                width / 2 + Phaser.Math.Between(-50, 50),
                height / 2 + Phaser.Math.Between(-50, 50),
                damage.total,
                damage.isCrit
            );

            this.gameData.stats.totalDamageDealt += damage.total;
        }
    }

    /**
     * 샌드백 애니메이션 업데이트
     * @param {number} deltaSeconds - 경과 시간 (초)
     */
    updateSandbagAnimation(deltaSeconds) {
        // 스프링 효과로 흔들림 감소
        const springStrength = 10;
        const damping = 0.95;

        this.sandbagSwingSpeed -= this.sandbagSwing * springStrength * deltaSeconds;
        this.sandbagSwingSpeed *= damping;
        this.sandbagSwing += this.sandbagSwingSpeed * deltaSeconds;

        // 회전 적용
        this.sandbag.setRotation(this.sandbagSwing * 0.01);
    }

    /**
     * 데미지 넘버 풀 생성
     */
    createDamageNumberPool() {
        const poolSize = 30;

        for (let i = 0; i < poolSize; i++) {
            const text = this.add.text(0, 0, '', {
                fontSize: '32px',
                fontFamily: 'Arial, sans-serif',
                color: '#ffffff',
                fontStyle: 'bold',
                stroke: '#000000',
                strokeThickness: 4
            });
            text.setOrigin(0.5);
            text.setVisible(false);
            this.damageNumbersPool.push(text);
        }
    }

    /**
     * 데미지 넘버 가져오기
     * @returns {Phaser.GameObjects.Text} 데미지 넘버 텍스트
     */
    getDamageNumber() {
        for (const text of this.damageNumbersPool) {
            if (!text.visible) {
                text.setVisible(true);
                return text;
            }
        }

        // 풀이 가득 차면 새로 생성
        const text = this.add.text(0, 0, '', {
            fontSize: '32px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4
        });
        text.setOrigin(0.5);
        this.damageNumbersPool.push(text);
        return text;
    }

    /**
     * 데미지 넘버 반환
     * @param {Phaser.GameObjects.Text} text - 데미지 넘버 텍스트
     */
    returnDamageNumber(text) {
        text.setVisible(false);
    }

    /**
     * 파티클 시스템 생성
     */
    createParticleSystems() {
        // 히트 파티클
        this.hitParticles = this.add.particles(0, 0, 'particle', {
            speed: { min: 100, max: 300 },
            angle: { min: 0, max: 360 },
            scale: { start: 1, end: 0 },
            lifespan: 500,
            gravityY: 300,
            tint: 0xffffff
        });

        // 승리 파티클
        this.victoryParticles = this.add.particles(0, 0, 'particle', {
            speed: { min: 200, max: 400 },
            angle: { min: 0, max: 360 },
            scale: { start: 1.5, end: 0 },
            lifespan: 1000,
            tint: 0xffd700
        });

        // 파티클 텍스처 생성 (간단한 원)
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        graphics.fillStyle(0xffffff);
        graphics.fillCircle(4, 4, 4);
        graphics.generateTexture('particle', 8, 8);
        graphics.destroy();
    }

    /**
     * 입력 설정
     */
    setupInput() {
        // 스페이스바로도 클릭 가능
        this.input.keyboard.on('keydown-SPACE', () => {
            const width = this.cameras.main.width;
            const height = this.cameras.main.height;
            this.onSandbagClick({ x: width / 2, y: height / 2 - 50 });
        });
    }

    /**
     * 업그레이드 패널 열기
     */
    openUpgradePanel() {
        if (!this.scene.isActive('UpgradeScene')) {
            this.scene.launch('UpgradeScene');
        } else {
            this.scene.stop('UpgradeScene');
        }
    }

    /**
     * 스킬 사용
     * @param {string} skillId - 스킬 ID
     */
    useSkill(skillId) {
        const result = SkillManager.useSkill(skillId, this.gameData);

        if (!result.success) {
            console.log('스킬 사용 실패:', skillId);
            return;
        }

        console.log('스킬 사용:', skillId, result.effect);

        // 스킬 효과 처리
        if (result.effect.type === 'instant') {
            // 즉시 데미지
            this.dealDamage(result.effect.damage, result.effect.isCrit);

            const width = this.cameras.main.width;
            const height = this.cameras.main.height;
            this.showClickEffect(width / 2, height / 2 - 50, result.effect.damage, result.effect.isCrit);

            // 화면 쉐이크
            this.cameras.main.shake(200, 0.02);
        } else if (result.effect.type === 'buff') {
            // 버프 활성화 시각 효과
            this.showBuffEffect(result.effect.buffType);
        }

        // UIScene에 이벤트 전송
        this.events.emit('skill-used', { skillId, effect: result.effect });
    }

    /**
     * 버프 효과 표시
     * @param {string} buffType - 버프 타입
     */
    showBuffEffect(buffType) {
        // 샌드백에 오라 효과
        const color = buffType === 'comboRush' ? 0xff0000 : 0xffd700;

        const aura = this.add.circle(
            this.sandbag.x,
            this.sandbag.y,
            100,
            color,
            0.3
        );

        this.tweens.add({
            targets: aura,
            scale: 1.5,
            alpha: 0,
            duration: 500,
            repeat: -1
        });

        // 버프 종료 시 오라 제거
        const checkBuff = () => {
            if (!SkillManager.isBuffActive(this.gameData, buffType)) {
                aura.destroy();
            } else {
                this.time.delayedCall(100, checkBuff);
            }
        };
        this.time.delayedCall(100, checkBuff);
    }
}

// 전역으로 사용 가능하도록 내보내기
window.GameScene = GameScene;
