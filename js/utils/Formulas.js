/**
 * Formulas.js
 * 게임 밸런스 및 계산식을 관리하는 클래스
 */

class Formulas {
    // 게임 밸런스 상수
    static BALANCE = {
        // 시작 값
        STARTING_GOLD: 0,
        STARTING_CLICK_POWER: 1,
        STARTING_STAGE: 1,

        // 업그레이드 비용 성장률
        UPGRADE_COST_MULTIPLIER: 1.15,
        UPGRADE_COST_MULTIPLIER_HIGH: 1.2,  // 높은 등급 업그레이드용

        // 적 체력 스케일링
        ENEMY_HP_BASE: 100,
        ENEMY_HP_MULTIPLIER: 1.15,

        // 골드 보상 스케일링
        GOLD_REWARD_BASE: 10,
        GOLD_REWARD_MULTIPLIER: 1.2,

        // 크리티컬
        CRIT_BASE_CHANCE: 0.05,         // 5%
        CRIT_BASE_MULTIPLIER: 2.0,      // 2배
        CRIT_CHANCE_PER_LEVEL: 0.02,    // 레벨당 +2%
        CRIT_MULTIPLIER_PER_LEVEL: 0.5, // 레벨당 +0.5배
        CRIT_MAX_CHANCE: 0.5,           // 최대 50%

        // 프레스티지
        PRESTIGE_THRESHOLD: 100,              // 스테이지 100 도달 시
        PRESTIGE_BONUS_PER_POINT: 0.1,       // 포인트당 +10% 데미지
        PRESTIGE_POINTS_PER_STAGE: 0.1,      // 스테이지당 0.1 포인트

        // 오프라인
        OFFLINE_EFFICIENCY: 0.5,        // 50% 효율
        OFFLINE_MAX_HOURS: 8,           // 최대 8시간

        // 자동 클릭
        AUTO_CLICK_PER_LEVEL: 1,        // 레벨당 초당 클릭 수

        // 스킬
        SKILL_COOLDOWNS: {
            SKILL1: 5,    // 원투펀치: 5초
            SKILL2: 10,   // 박치기: 10초
            SKILL3: 20,   // 콤보 러쉬: 20초
            SKILL4: 30    // 골드 러쉬: 30초
        }
    };

    /**
     * 업그레이드 비용 계산
     * @param {number} baseCost - 기본 비용
     * @param {number} level - 현재 레벨
     * @param {number} multiplier - 비용 배율 (기본값: 1.15)
     * @returns {number} 계산된 비용
     */
    static calculateUpgradeCost(baseCost, level, multiplier = null) {
        if (multiplier === null) {
            multiplier = this.BALANCE.UPGRADE_COST_MULTIPLIER;
        }
        return Math.floor(baseCost * Math.pow(multiplier, level));
    }

    /**
     * 적 체력 계산
     * @param {number} stage - 스테이지 번호
     * @returns {number} 적 체력
     */
    static calculateEnemyHP(stage) {
        return Math.floor(
            this.BALANCE.ENEMY_HP_BASE *
            Math.pow(this.BALANCE.ENEMY_HP_MULTIPLIER, stage - 1)
        );
    }

    /**
     * 골드 보상 계산
     * @param {number} stage - 스테이지 번호
     * @returns {number} 골드 보상
     */
    static calculateGoldReward(stage) {
        return Math.floor(
            this.BALANCE.GOLD_REWARD_BASE *
            Math.pow(this.BALANCE.GOLD_REWARD_MULTIPLIER, stage - 1)
        );
    }

    /**
     * 크리티컬 확률 계산
     * @param {number} critLevel - 크리티컬 확률 업그레이드 레벨
     * @returns {number} 크리티컬 확률 (0~1)
     */
    static calculateCritChance(critLevel) {
        const chance = this.BALANCE.CRIT_BASE_CHANCE +
                      (critLevel * this.BALANCE.CRIT_CHANCE_PER_LEVEL);
        return Math.min(chance, this.BALANCE.CRIT_MAX_CHANCE);
    }

    /**
     * 크리티컬 배율 계산
     * @param {number} critMultLevel - 크리티컬 배율 업그레이드 레벨
     * @returns {number} 크리티컬 배율
     */
    static calculateCritMultiplier(critMultLevel) {
        return this.BALANCE.CRIT_BASE_MULTIPLIER +
               (critMultLevel * this.BALANCE.CRIT_MULTIPLIER_PER_LEVEL);
    }

    /**
     * 총 데미지 계산 (클릭당)
     * @param {number} basePower - 기본 펀치력
     * @param {number} punchUpgradeLevel - 펀치력 업그레이드 레벨
     * @param {number} prestigeBonus - 프레스티지 보너스 배율
     * @param {boolean} isCrit - 크리티컬 여부
     * @param {number} critMultiplier - 크리티컬 배율
     * @returns {number} 총 데미지
     */
    static calculateTotalDamage(basePower, punchUpgradeLevel, prestigeBonus, isCrit, critMultiplier) {
        let damage = basePower + punchUpgradeLevel;
        damage *= (1 + prestigeBonus);

        if (isCrit) {
            damage *= critMultiplier;
        }

        return Math.floor(damage);
    }

    /**
     * 초당 자동 클릭 횟수 계산
     * @param {number} autoClickLevel - 자동 클릭 업그레이드 레벨
     * @returns {number} 초당 클릭 횟수
     */
    static calculateAutoClicksPerSecond(autoClickLevel) {
        return autoClickLevel * this.BALANCE.AUTO_CLICK_PER_LEVEL;
    }

    /**
     * 프레스티지 포인트 계산
     * @param {number} currentStage - 현재 스테이지
     * @returns {number} 획득할 프레스티지 포인트
     */
    static calculatePrestigePoints(currentStage) {
        if (currentStage < this.BALANCE.PRESTIGE_THRESHOLD) {
            return 0;
        }
        return Math.floor(currentStage * this.BALANCE.PRESTIGE_POINTS_PER_STAGE);
    }

    /**
     * 프레스티지 보너스 배율 계산
     * @param {number} prestigePoints - 프레스티지 포인트
     * @returns {number} 보너스 배율 (예: 0.5 = +50%)
     */
    static calculatePrestigeBonus(prestigePoints) {
        return prestigePoints * this.BALANCE.PRESTIGE_BONUS_PER_POINT;
    }

    /**
     * 오프라인 진행 계산
     * @param {number} offlineSeconds - 오프라인 시간 (초)
     * @param {number} goldPerSecond - 초당 골드 획득량
     * @returns {object} {gold: number, timeProcessed: number}
     */
    static calculateOfflineProgress(offlineSeconds, goldPerSecond) {
        // 최대 8시간까지만 계산
        const maxSeconds = this.BALANCE.OFFLINE_MAX_HOURS * 3600;
        const actualSeconds = Math.min(offlineSeconds, maxSeconds);

        // 50% 효율로 계산
        const gold = Math.floor(
            actualSeconds * goldPerSecond * this.BALANCE.OFFLINE_EFFICIENCY
        );

        return {
            gold: gold,
            timeProcessed: actualSeconds
        };
    }

    /**
     * DPS (초당 데미지) 계산
     * @param {number} clickDamage - 클릭당 데미지
     * @param {number} autoClicksPerSecond - 초당 자동 클릭 횟수
     * @param {number} critChance - 크리티컬 확률
     * @param {number} critMultiplier - 크리티컬 배율
     * @returns {number} 예상 DPS
     */
    static calculateDPS(clickDamage, autoClicksPerSecond, critChance, critMultiplier) {
        // 평균 크리티컬 배율 계산
        const avgMultiplier = (1 - critChance) * 1 + critChance * critMultiplier;

        // DPS = 클릭 데미지 × 자동 클릭 × 평균 배율
        return Math.floor(clickDamage * autoClicksPerSecond * avgMultiplier);
    }

    /**
     * 초당 골드 획득량 계산
     * @param {number} dps - 초당 데미지
     * @param {number} enemyHP - 적 체력
     * @param {number} goldReward - 골드 보상
     * @returns {number} 초당 골드
     */
    static calculateGoldPerSecond(dps, enemyHP, goldReward) {
        if (dps <= 0 || enemyHP <= 0) {
            return 0;
        }

        // 적을 처치하는 데 걸리는 시간
        const timeToKill = enemyHP / dps;

        // 초당 골드 = 보상 / 처치 시간
        return goldReward / timeToKill;
    }

    /**
     * 스킬 데미지 계산
     * @param {number} baseDamage - 기본 데미지
     * @param {number} skillMultiplier - 스킬 배율
     * @returns {number} 스킬 데미지
     */
    static calculateSkillDamage(baseDamage, skillMultiplier) {
        return Math.floor(baseDamage * skillMultiplier);
    }

    /**
     * 크리티컬 발생 여부 판정
     * @param {number} critChance - 크리티컬 확률 (0~1)
     * @returns {boolean} 크리티컬 발생 여부
     */
    static rollCritical(critChance) {
        return Math.random() < critChance;
    }

    /**
     * 다음 스테이지까지 남은 체력 비율
     * @param {number} currentHP - 현재 체력
     * @param {number} maxHP - 최대 체력
     * @returns {number} 비율 (0~1)
     */
    static getHealthPercentage(currentHP, maxHP) {
        if (maxHP <= 0) return 0;
        return Math.max(0, Math.min(1, currentHP / maxHP));
    }

    /**
     * 레벨 제한 확인
     * @param {number} level - 현재 레벨
     * @param {number} maxLevel - 최대 레벨
     * @returns {boolean} 업그레이드 가능 여부
     */
    static canUpgrade(level, maxLevel = Infinity) {
        return level < maxLevel;
    }
}

// 전역으로 사용 가능하도록 내보내기
window.Formulas = Formulas;
