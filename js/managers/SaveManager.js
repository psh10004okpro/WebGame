/**
 * SaveManager.js
 * 게임 데이터 저장/로드를 관리하는 클래스
 */

class SaveManager {
    static SAVE_KEY = 'punchking_save_v1';
    static AUTO_SAVE_INTERVAL = 30000; // 30초마다 자동 저장

    /**
     * 기본 게임 데이터 구조
     */
    static getDefaultData() {
        return {
            // 기본 리소스
            gold: Formulas.BALANCE.STARTING_GOLD,
            clickPower: Formulas.BALANCE.STARTING_CLICK_POWER,
            currentStage: Formulas.BALANCE.STARTING_STAGE,

            // 업그레이드 레벨
            upgrades: {
                punchPower: 0,
                autoClicker: 0,
                critChance: 0,
                critMultiplier: 0
            },

            // 프레스티지
            prestigePoints: 0,
            prestigeCount: 0,

            // 통계
            stats: {
                totalClicks: 0,
                totalGoldEarned: 0,
                totalDamageDealt: 0,
                highestStage: 1,
                playTime: 0
            },

            // 적 상태
            enemyCurrentHP: 0,
            enemyMaxHP: 0,

            // 스킬 쿨다운 (남은 시간)
            skillCooldowns: {
                skill1: 0,
                skill2: 0,
                skill3: 0,
                skill4: 0
            },

            // 버프 상태
            activeBuffs: {
                comboRush: 0,    // 남은 시간 (초)
                goldRush: 0      // 남은 시간 (초)
            },

            // 타임스탬프
            lastSaveTime: Date.now(),
            createdAt: Date.now()
        };
    }

    /**
     * 게임 데이터 저장
     * @param {object} gameData - 저장할 게임 데이터
     * @returns {boolean} 저장 성공 여부
     */
    static save(gameData) {
        try {
            gameData.lastSaveTime = Date.now();
            const jsonData = JSON.stringify(gameData);
            localStorage.setItem(this.SAVE_KEY, jsonData);
            console.log('게임 저장 완료');
            return true;
        } catch (error) {
            console.error('저장 실패:', error);
            return false;
        }
    }

    /**
     * 게임 데이터 로드
     * @returns {object} 로드된 게임 데이터 또는 기본 데이터
     */
    static load() {
        try {
            const jsonData = localStorage.getItem(this.SAVE_KEY);

            if (!jsonData) {
                console.log('저장 데이터 없음, 새 게임 시작');
                return this.getDefaultData();
            }

            const loadedData = JSON.parse(jsonData);

            // 기본 데이터와 병합 (새로운 필드 추가 대응)
            const defaultData = this.getDefaultData();
            const mergedData = this.mergeData(defaultData, loadedData);

            console.log('게임 로드 완료');
            return mergedData;
        } catch (error) {
            console.error('로드 실패:', error);
            return this.getDefaultData();
        }
    }

    /**
     * 데이터 병합 (기본값 + 저장값)
     * @param {object} defaultData - 기본 데이터
     * @param {object} loadedData - 로드된 데이터
     * @returns {object} 병합된 데이터
     */
    static mergeData(defaultData, loadedData) {
        const merged = { ...defaultData };

        for (const key in loadedData) {
            if (typeof loadedData[key] === 'object' && !Array.isArray(loadedData[key])) {
                merged[key] = { ...defaultData[key], ...loadedData[key] };
            } else {
                merged[key] = loadedData[key];
            }
        }

        return merged;
    }

    /**
     * 오프라인 진행 계산
     * @param {object} gameData - 게임 데이터
     * @returns {object} {offlineGold: number, offlineTime: number}
     */
    static calculateOfflineProgress(gameData) {
        const now = Date.now();
        const lastSave = gameData.lastSaveTime || now;
        const offlineSeconds = Math.floor((now - lastSave) / 1000);

        // 1분 미만은 오프라인 진행 없음
        if (offlineSeconds < 60) {
            return { offlineGold: 0, offlineTime: 0 };
        }

        // 초당 골드 계산
        const autoClicks = Formulas.calculateAutoClicksPerSecond(gameData.upgrades.autoClicker);

        if (autoClicks <= 0) {
            return { offlineGold: 0, offlineTime: offlineSeconds };
        }

        // 크리티컬 확률 및 배율
        const critChance = Formulas.calculateCritChance(gameData.upgrades.critChance);
        const critMultiplier = Formulas.calculateCritMultiplier(gameData.upgrades.critMultiplier);

        // 기본 데미지
        const prestigeBonus = Formulas.calculatePrestigeBonus(gameData.prestigePoints);
        const baseDamage = Formulas.calculateTotalDamage(
            gameData.clickPower,
            gameData.upgrades.punchPower,
            prestigeBonus,
            false,
            1
        );

        // DPS 계산
        const dps = Formulas.calculateDPS(baseDamage, autoClicks, critChance, critMultiplier);

        // 현재 스테이지 기준 골드
        const enemyHP = Formulas.calculateEnemyHP(gameData.currentStage);
        const goldReward = Formulas.calculateGoldReward(gameData.currentStage);
        const goldPerSecond = Formulas.calculateGoldPerSecond(dps, enemyHP, goldReward);

        // 오프라인 진행 계산
        const result = Formulas.calculateOfflineProgress(offlineSeconds, goldPerSecond);

        return {
            offlineGold: result.gold,
            offlineTime: result.timeProcessed
        };
    }

    /**
     * 저장 데이터 삭제
     * @returns {boolean} 삭제 성공 여부
     */
    static deleteSave() {
        try {
            localStorage.removeItem(this.SAVE_KEY);
            console.log('저장 데이터 삭제 완료');
            return true;
        } catch (error) {
            console.error('삭제 실패:', error);
            return false;
        }
    }

    /**
     * 저장 데이터 내보내기 (JSON 문자열)
     * @param {object} gameData - 게임 데이터
     * @returns {string} JSON 문자열
     */
    static exportSave(gameData) {
        try {
            return JSON.stringify(gameData);
        } catch (error) {
            console.error('내보내기 실패:', error);
            return null;
        }
    }

    /**
     * 저장 데이터 가져오기 (JSON 문자열에서)
     * @param {string} jsonString - JSON 문자열
     * @returns {object|null} 게임 데이터 또는 null
     */
    static importSave(jsonString) {
        try {
            const data = JSON.parse(jsonString);

            // 기본 필드 검증
            if (!data.gold || !data.currentStage || !data.upgrades) {
                throw new Error('잘못된 저장 데이터 형식');
            }

            // 기본 데이터와 병합
            const defaultData = this.getDefaultData();
            return this.mergeData(defaultData, data);
        } catch (error) {
            console.error('가져오기 실패:', error);
            return null;
        }
    }

    /**
     * 저장 데이터 검증
     * @param {object} gameData - 게임 데이터
     * @returns {boolean} 유효성 여부
     */
    static validateSaveData(gameData) {
        try {
            // 필수 필드 확인
            const requiredFields = ['gold', 'currentStage', 'upgrades', 'prestigePoints'];
            for (const field of requiredFields) {
                if (!(field in gameData)) {
                    return false;
                }
            }

            // 숫자 필드 검증
            if (typeof gameData.gold !== 'number' || gameData.gold < 0) {
                return false;
            }

            if (typeof gameData.currentStage !== 'number' || gameData.currentStage < 1) {
                return false;
            }

            return true;
        } catch (error) {
            console.error('검증 실패:', error);
            return false;
        }
    }

    /**
     * 자동 저장 시작
     * @param {function} saveFunction - 저장 함수
     * @returns {number} interval ID
     */
    static startAutoSave(saveFunction) {
        return setInterval(() => {
            console.log('자동 저장 실행...');
            saveFunction();
        }, this.AUTO_SAVE_INTERVAL);
    }

    /**
     * 자동 저장 중지
     * @param {number} intervalId - interval ID
     */
    static stopAutoSave(intervalId) {
        if (intervalId) {
            clearInterval(intervalId);
            console.log('자동 저장 중지');
        }
    }
}

// 전역으로 사용 가능하도록 내보내기
window.SaveManager = SaveManager;
