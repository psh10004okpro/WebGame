/**
 * UpgradeManager.js
 * 업그레이드 시스템을 관리하는 클래스
 */

class UpgradeManager {
    /**
     * 업그레이드 정의
     */
    static UPGRADES = {
        punchPower: {
            id: 'punchPower',
            name: '펀치력',
            description: '클릭당 데미지 +1',
            baseCost: 10,
            costMultiplier: 1.15,
            maxLevel: Infinity,
            icon: '👊',
            effectPerLevel: 1
        },
        autoClicker: {
            id: 'autoClicker',
            name: '자동 클릭',
            description: '초당 자동 클릭 +1',
            baseCost: 100,
            costMultiplier: 1.15,
            maxLevel: Infinity,
            icon: '🤖',
            effectPerLevel: 1
        },
        critChance: {
            id: 'critChance',
            name: '크리티컬 확률',
            description: '크리티컬 확률 +2%',
            baseCost: 500,
            costMultiplier: 1.15,
            maxLevel: 25, // 최대 50% 크리티컬 확률
            icon: '⭐',
            effectPerLevel: 0.02
        },
        critMultiplier: {
            id: 'critMultiplier',
            name: '크리티컬 배율',
            description: '크리티컬 데미지 +0.5배',
            baseCost: 1000,
            costMultiplier: 1.2,
            maxLevel: Infinity,
            icon: '💥',
            effectPerLevel: 0.5
        }
    };

    /**
     * 업그레이드 비용 계산
     * @param {string} upgradeId - 업그레이드 ID
     * @param {number} currentLevel - 현재 레벨
     * @returns {number} 비용
     */
    static getUpgradeCost(upgradeId, currentLevel) {
        const upgrade = this.UPGRADES[upgradeId];
        if (!upgrade) return 0;

        return Formulas.calculateUpgradeCost(
            upgrade.baseCost,
            currentLevel,
            upgrade.costMultiplier
        );
    }

    /**
     * 업그레이드 가능 여부 확인
     * @param {string} upgradeId - 업그레이드 ID
     * @param {number} currentLevel - 현재 레벨
     * @param {number} currentGold - 현재 골드
     * @returns {boolean} 업그레이드 가능 여부
     */
    static canUpgrade(upgradeId, currentLevel, currentGold) {
        const upgrade = this.UPGRADES[upgradeId];
        if (!upgrade) return false;

        // 최대 레벨 확인
        if (currentLevel >= upgrade.maxLevel) {
            return false;
        }

        // 골드 확인
        const cost = this.getUpgradeCost(upgradeId, currentLevel);
        return currentGold >= cost;
    }

    /**
     * 업그레이드 실행
     * @param {string} upgradeId - 업그레이드 ID
     * @param {object} gameData - 게임 데이터
     * @returns {object} {success: boolean, newLevel: number, costPaid: number}
     */
    static purchaseUpgrade(upgradeId, gameData) {
        const upgrade = this.UPGRADES[upgradeId];
        if (!upgrade) {
            return { success: false, newLevel: 0, costPaid: 0 };
        }

        const currentLevel = gameData.upgrades[upgradeId] || 0;
        const cost = this.getUpgradeCost(upgradeId, currentLevel);

        // 구매 가능 여부 확인
        if (!this.canUpgrade(upgradeId, currentLevel, gameData.gold)) {
            return { success: false, newLevel: currentLevel, costPaid: 0 };
        }

        // 골드 차감 및 레벨 증가
        gameData.gold -= cost;
        gameData.upgrades[upgradeId] = currentLevel + 1;

        return {
            success: true,
            newLevel: currentLevel + 1,
            costPaid: cost
        };
    }

    /**
     * 업그레이드 정보 가져오기
     * @param {string} upgradeId - 업그레이드 ID
     * @param {number} currentLevel - 현재 레벨
     * @returns {object} 업그레이드 정보
     */
    static getUpgradeInfo(upgradeId, currentLevel) {
        const upgrade = this.UPGRADES[upgradeId];
        if (!upgrade) return null;

        const cost = this.getUpgradeCost(upgradeId, currentLevel);
        const nextCost = this.getUpgradeCost(upgradeId, currentLevel + 1);
        const isMaxLevel = currentLevel >= upgrade.maxLevel;

        return {
            id: upgrade.id,
            name: upgrade.name,
            description: upgrade.description,
            icon: upgrade.icon,
            currentLevel: currentLevel,
            maxLevel: upgrade.maxLevel,
            cost: cost,
            nextCost: nextCost,
            isMaxLevel: isMaxLevel,
            currentEffect: this.getUpgradeEffect(upgradeId, currentLevel),
            nextEffect: this.getUpgradeEffect(upgradeId, currentLevel + 1)
        };
    }

    /**
     * 업그레이드 효과 계산
     * @param {string} upgradeId - 업그레이드 ID
     * @param {number} level - 레벨
     * @returns {number} 효과값
     */
    static getUpgradeEffect(upgradeId, level) {
        const upgrade = this.UPGRADES[upgradeId];
        if (!upgrade) return 0;

        // 업그레이드 종류에 따라 효과 계산
        switch (upgradeId) {
            case 'punchPower':
                return level * upgrade.effectPerLevel;

            case 'autoClicker':
                return level * upgrade.effectPerLevel;

            case 'critChance':
                return Formulas.calculateCritChance(level);

            case 'critMultiplier':
                return Formulas.calculateCritMultiplier(level);

            default:
                return level * upgrade.effectPerLevel;
        }
    }

    /**
     * 모든 업그레이드 정보 가져오기
     * @param {object} gameData - 게임 데이터
     * @returns {array} 업그레이드 정보 배열
     */
    static getAllUpgrades(gameData) {
        const upgrades = [];

        for (const upgradeId in this.UPGRADES) {
            const currentLevel = gameData.upgrades[upgradeId] || 0;
            const info = this.getUpgradeInfo(upgradeId, currentLevel);
            info.canAfford = this.canUpgrade(upgradeId, currentLevel, gameData.gold);
            upgrades.push(info);
        }

        return upgrades;
    }

    /**
     * 업그레이드 효과 텍스트 생성
     * @param {string} upgradeId - 업그레이드 ID
     * @param {number} level - 레벨
     * @returns {string} 효과 텍스트
     */
    static getEffectText(upgradeId, level) {
        const effect = this.getUpgradeEffect(upgradeId, level);

        switch (upgradeId) {
            case 'punchPower':
                return `+${effect} 데미지`;

            case 'autoClicker':
                return `초당 ${effect}회`;

            case 'critChance':
                return NumberFormatter.formatPercent(effect);

            case 'critMultiplier':
                return NumberFormatter.formatMultiplier(effect);

            default:
                return `${effect}`;
        }
    }

    /**
     * 대량 구매 (가능한 만큼)
     * @param {string} upgradeId - 업그레이드 ID
     * @param {object} gameData - 게임 데이터
     * @param {number} maxPurchases - 최대 구매 횟수
     * @returns {object} {totalPurchased: number, totalCost: number}
     */
    static bulkPurchase(upgradeId, gameData, maxPurchases = 10) {
        let totalPurchased = 0;
        let totalCost = 0;

        for (let i = 0; i < maxPurchases; i++) {
            const result = this.purchaseUpgrade(upgradeId, gameData);

            if (!result.success) {
                break;
            }

            totalPurchased++;
            totalCost += result.costPaid;
        }

        return {
            totalPurchased: totalPurchased,
            totalCost: totalCost
        };
    }

    /**
     * 다음 레벨까지 필요한 골드 계산
     * @param {string} upgradeId - 업그레이드 ID
     * @param {number} currentLevel - 현재 레벨
     * @param {number} currentGold - 현재 골드
     * @returns {number} 부족한 골드
     */
    static getGoldNeeded(upgradeId, currentLevel, currentGold) {
        const cost = this.getUpgradeCost(upgradeId, currentLevel);
        return Math.max(0, cost - currentGold);
    }

    /**
     * 총 업그레이드 투자 비용 계산
     * @param {string} upgradeId - 업그레이드 ID
     * @param {number} toLevel - 목표 레벨
     * @returns {number} 총 비용
     */
    static getTotalInvestment(upgradeId, toLevel) {
        const upgrade = this.UPGRADES[upgradeId];
        if (!upgrade) return 0;

        let total = 0;
        for (let i = 0; i < toLevel; i++) {
            total += this.getUpgradeCost(upgradeId, i);
        }

        return total;
    }

    /**
     * 업그레이드 효율성 계산 (골드당 효과)
     * @param {string} upgradeId - 업그레이드 ID
     * @param {number} currentLevel - 현재 레벨
     * @returns {number} 효율성 점수
     */
    static getEfficiency(upgradeId, currentLevel) {
        const cost = this.getUpgradeCost(upgradeId, currentLevel);
        const effect = this.getUpgradeEffect(upgradeId, currentLevel + 1) -
                      this.getUpgradeEffect(upgradeId, currentLevel);

        if (cost === 0) return Infinity;
        return effect / cost;
    }

    /**
     * 추천 업그레이드 순서 (효율성 기준)
     * @param {object} gameData - 게임 데이터
     * @returns {array} 추천 업그레이드 ID 배열
     */
    static getRecommendedUpgrades(gameData) {
        const upgrades = this.getAllUpgrades(gameData);

        // 효율성 계산 및 정렬
        const sorted = upgrades
            .filter(u => !u.isMaxLevel)
            .map(u => ({
                id: u.id,
                efficiency: this.getEfficiency(u.id, u.currentLevel),
                canAfford: u.canAfford
            }))
            .sort((a, b) => b.efficiency - a.efficiency);

        return sorted.map(u => u.id);
    }
}

// 전역으로 사용 가능하도록 내보내기
window.UpgradeManager = UpgradeManager;
