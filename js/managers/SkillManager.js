/**
 * SkillManager.js
 * 스킬 시스템을 관리하는 클래스
 */

class SkillManager {
    /**
     * 스킬 정의
     */
    static SKILLS = {
        skill1: {
            id: 'skill1',
            name: '원투펀치',
            description: '즉시 데미지 × 2',
            icon: '👊👊',
            cooldown: 5,
            type: 'instant',
            damageMultiplier: 2,
            color: 0xff6b6b
        },
        skill2: {
            id: 'skill2',
            name: '박치기',
            description: '즉시 데미지 × 5',
            icon: '💢',
            cooldown: 10,
            type: 'instant',
            damageMultiplier: 5,
            color: 0xff8c42
        },
        skill3: {
            id: 'skill3',
            name: '콤보 러쉬',
            description: '5초간 클릭 데미지 2배',
            icon: '🔥',
            cooldown: 20,
            type: 'buff',
            duration: 5,
            damageMultiplier: 2,
            color: 0xffd93d
        },
        skill4: {
            id: 'skill4',
            name: '골드 러쉬',
            description: '10초간 골드 획득 3배',
            icon: '💰',
            cooldown: 30,
            type: 'buff',
            duration: 10,
            goldMultiplier: 3,
            color: 0xffd700
        }
    };

    /**
     * 스킬 사용 가능 여부 확인
     * @param {string} skillId - 스킬 ID
     * @param {object} gameData - 게임 데이터
     * @returns {boolean} 사용 가능 여부
     */
    static canUseSkill(skillId, gameData) {
        const skill = this.SKILLS[skillId];
        if (!skill) return false;

        // 쿨다운 확인
        const remainingCooldown = gameData.skillCooldowns[skillId] || 0;
        return remainingCooldown <= 0;
    }

    /**
     * 스킬 사용
     * @param {string} skillId - 스킬 ID
     * @param {object} gameData - 게임 데이터
     * @returns {object} {success: boolean, effect: object}
     */
    static useSkill(skillId, gameData) {
        const skill = this.SKILLS[skillId];
        if (!skill) {
            return { success: false, effect: null };
        }

        // 사용 가능 여부 확인
        if (!this.canUseSkill(skillId, gameData)) {
            return { success: false, effect: null };
        }

        // 쿨다운 설정
        gameData.skillCooldowns[skillId] = skill.cooldown;

        // 스킬 타입에 따라 효과 처리
        const effect = this.applySkillEffect(skillId, gameData);

        return {
            success: true,
            effect: effect
        };
    }

    /**
     * 스킬 효과 적용
     * @param {string} skillId - 스킬 ID
     * @param {object} gameData - 게임 데이터
     * @returns {object} 효과 정보
     */
    static applySkillEffect(skillId, gameData) {
        const skill = this.SKILLS[skillId];

        switch (skill.type) {
            case 'instant':
                // 즉시 데미지 스킬
                return this.applyInstantDamage(skillId, gameData);

            case 'buff':
                // 버프 스킬
                return this.applyBuff(skillId, gameData);

            default:
                return null;
        }
    }

    /**
     * 즉시 데미지 스킬 적용
     * @param {string} skillId - 스킬 ID
     * @param {object} gameData - 게임 데이터
     * @returns {object} 데미지 정보
     */
    static applyInstantDamage(skillId, gameData) {
        const skill = this.SKILLS[skillId];

        // 기본 클릭 데미지 계산
        const prestigeBonus = Formulas.calculatePrestigeBonus(gameData.prestigePoints);
        const critChance = Formulas.calculateCritChance(gameData.upgrades.critChance);
        const critMultiplier = Formulas.calculateCritMultiplier(gameData.upgrades.critMultiplier);
        const isCrit = Formulas.rollCritical(critChance);

        const baseDamage = Formulas.calculateTotalDamage(
            gameData.clickPower,
            gameData.upgrades.punchPower,
            prestigeBonus,
            isCrit,
            critMultiplier
        );

        // 스킬 배율 적용
        const skillDamage = Formulas.calculateSkillDamage(baseDamage, skill.damageMultiplier);

        return {
            type: 'instant',
            damage: skillDamage,
            isCrit: isCrit,
            multiplier: skill.damageMultiplier
        };
    }

    /**
     * 버프 스킬 적용
     * @param {string} skillId - 스킬 ID
     * @param {object} gameData - 게임 데이터
     * @returns {object} 버프 정보
     */
    static applyBuff(skillId, gameData) {
        const skill = this.SKILLS[skillId];

        // 버프 타입에 따라 처리
        if (skillId === 'skill3') {
            // 콤보 러쉬
            gameData.activeBuffs.comboRush = skill.duration;

            return {
                type: 'buff',
                buffType: 'comboRush',
                duration: skill.duration,
                multiplier: skill.damageMultiplier
            };
        } else if (skillId === 'skill4') {
            // 골드 러쉬
            gameData.activeBuffs.goldRush = skill.duration;

            return {
                type: 'buff',
                buffType: 'goldRush',
                duration: skill.duration,
                multiplier: skill.goldMultiplier
            };
        }

        return null;
    }

    /**
     * 스킬 쿨다운 업데이트
     * @param {object} gameData - 게임 데이터
     * @param {number} deltaTime - 경과 시간 (초)
     */
    static updateCooldowns(gameData, deltaTime) {
        for (const skillId in gameData.skillCooldowns) {
            if (gameData.skillCooldowns[skillId] > 0) {
                gameData.skillCooldowns[skillId] = Math.max(
                    0,
                    gameData.skillCooldowns[skillId] - deltaTime
                );
            }
        }
    }

    /**
     * 버프 지속시간 업데이트
     * @param {object} gameData - 게임 데이터
     * @param {number} deltaTime - 경과 시간 (초)
     */
    static updateBuffs(gameData, deltaTime) {
        for (const buffType in gameData.activeBuffs) {
            if (gameData.activeBuffs[buffType] > 0) {
                gameData.activeBuffs[buffType] = Math.max(
                    0,
                    gameData.activeBuffs[buffType] - deltaTime
                );
            }
        }
    }

    /**
     * 스킬 정보 가져오기
     * @param {string} skillId - 스킬 ID
     * @param {object} gameData - 게임 데이터
     * @returns {object} 스킬 정보
     */
    static getSkillInfo(skillId, gameData) {
        const skill = this.SKILLS[skillId];
        if (!skill) return null;

        const remainingCooldown = gameData.skillCooldowns[skillId] || 0;
        const isReady = remainingCooldown <= 0;

        return {
            id: skill.id,
            name: skill.name,
            description: skill.description,
            icon: skill.icon,
            cooldown: skill.cooldown,
            remainingCooldown: remainingCooldown,
            isReady: isReady,
            type: skill.type,
            color: skill.color
        };
    }

    /**
     * 모든 스킬 정보 가져오기
     * @param {object} gameData - 게임 데이터
     * @returns {array} 스킬 정보 배열
     */
    static getAllSkills(gameData) {
        const skills = [];

        for (const skillId in this.SKILLS) {
            skills.push(this.getSkillInfo(skillId, gameData));
        }

        return skills;
    }

    /**
     * 활성 버프 확인
     * @param {object} gameData - 게임 데이터
     * @param {string} buffType - 버프 타입
     * @returns {boolean} 버프 활성 여부
     */
    static isBuffActive(gameData, buffType) {
        return (gameData.activeBuffs[buffType] || 0) > 0;
    }

    /**
     * 버프 배율 가져오기
     * @param {object} gameData - 게임 데이터
     * @param {string} buffType - 버프 타입
     * @returns {number} 배율 (버프 없으면 1)
     */
    static getBuffMultiplier(gameData, buffType) {
        if (!this.isBuffActive(gameData, buffType)) {
            return 1;
        }

        if (buffType === 'comboRush') {
            return this.SKILLS.skill3.damageMultiplier;
        } else if (buffType === 'goldRush') {
            return this.SKILLS.skill4.goldMultiplier;
        }

        return 1;
    }

    /**
     * 스킬 데미지 예상치 계산
     * @param {string} skillId - 스킬 ID
     * @param {object} gameData - 게임 데이터
     * @returns {number} 예상 데미지
     */
    static estimateSkillDamage(skillId, gameData) {
        const skill = this.SKILLS[skillId];
        if (!skill || skill.type !== 'instant') {
            return 0;
        }

        const prestigeBonus = Formulas.calculatePrestigeBonus(gameData.prestigePoints);
        const baseDamage = Formulas.calculateTotalDamage(
            gameData.clickPower,
            gameData.upgrades.punchPower,
            prestigeBonus,
            false,
            1
        );

        return Formulas.calculateSkillDamage(baseDamage, skill.damageMultiplier);
    }

    /**
     * 스킬 쿨다운 비율 (0~1)
     * @param {string} skillId - 스킬 ID
     * @param {object} gameData - 게임 데이터
     * @returns {number} 쿨다운 비율
     */
    static getCooldownProgress(skillId, gameData) {
        const skill = this.SKILLS[skillId];
        if (!skill) return 0;

        const remaining = gameData.skillCooldowns[skillId] || 0;
        if (remaining <= 0) return 1;

        return 1 - (remaining / skill.cooldown);
    }

    /**
     * 스킬 쿨다운 초기화 (치트 또는 특수 이벤트용)
     * @param {object} gameData - 게임 데이터
     */
    static resetAllCooldowns(gameData) {
        for (const skillId in gameData.skillCooldowns) {
            gameData.skillCooldowns[skillId] = 0;
        }
    }

    /**
     * 버프 시간 연장
     * @param {object} gameData - 게임 데이터
     * @param {string} buffType - 버프 타입
     * @param {number} extraTime - 추가 시간 (초)
     */
    static extendBuff(gameData, buffType, extraTime) {
        if (gameData.activeBuffs[buffType]) {
            gameData.activeBuffs[buffType] += extraTime;
        }
    }
}

// 전역으로 사용 가능하도록 내보내기
window.SkillManager = SkillManager;
