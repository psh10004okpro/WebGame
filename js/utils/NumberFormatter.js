/**
 * NumberFormatter.js
 * 숫자를 한글 단위로 포맷팅하는 유틸리티 클래스
 */

class NumberFormatter {
    /**
     * 숫자를 한글 단위로 포맷팅
     * @param {number} num - 포맷팅할 숫자
     * @param {number} decimals - 소수점 자릿수 (기본값: 1)
     * @returns {string} 포맷팅된 문자열
     */
    static format(num, decimals = 1) {
        // 숫자가 아니거나 유효하지 않은 경우
        if (typeof num !== 'number' || isNaN(num) || !isFinite(num)) {
            return '0';
        }

        // 음수 처리
        const isNegative = num < 0;
        num = Math.abs(num);

        // 1만 미만: 쉼표로 구분
        if (num < 10000) {
            return (isNegative ? '-' : '') + Math.floor(num).toLocaleString('ko-KR');
        }

        // 1억 미만: 만 단위
        if (num < 100000000) {
            const value = num / 10000;
            return (isNegative ? '-' : '') + value.toFixed(decimals) + '만';
        }

        // 1조 미만: 억 단위
        if (num < 1000000000000) {
            const value = num / 100000000;
            return (isNegative ? '-' : '') + value.toFixed(decimals) + '억';
        }

        // 1경 미만: 조 단위
        if (num < 10000000000000000) {
            const value = num / 1000000000000;
            return (isNegative ? '-' : '') + value.toFixed(decimals) + '조';
        }

        // 1해 미만: 경 단위
        if (num < 100000000000000000000) {
            const value = num / 10000000000000000;
            return (isNegative ? '-' : '') + value.toFixed(decimals) + '경';
        }

        // 그 이상: 해 단위 (JavaScript Number의 한계)
        const value = num / 100000000000000000000;
        return (isNegative ? '-' : '') + value.toFixed(decimals) + '해';
    }

    /**
     * 짧은 포맷 (소수점 0자리)
     * @param {number} num - 포맷팅할 숫자
     * @returns {string} 포맷팅된 문자열
     */
    static formatShort(num) {
        return this.format(num, 0);
    }

    /**
     * 긴 포맷 (소수점 2자리)
     * @param {number} num - 포맷팅할 숫자
     * @returns {string} 포맷팅된 문자열
     */
    static formatLong(num) {
        return this.format(num, 2);
    }

    /**
     * 시간을 포맷팅 (초 -> 시:분:초)
     * @param {number} seconds - 초 단위 시간
     * @returns {string} 포맷팅된 시간 문자열
     */
    static formatTime(seconds) {
        if (typeof seconds !== 'number' || isNaN(seconds)) {
            return '0:00';
        }

        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);

        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * 퍼센트로 포맷팅
     * @param {number} value - 퍼센트 값 (0.05 = 5%)
     * @param {number} decimals - 소수점 자릿수
     * @returns {string} 포맷팅된 퍼센트 문자열
     */
    static formatPercent(value, decimals = 1) {
        if (typeof value !== 'number' || isNaN(value)) {
            return '0%';
        }
        return (value * 100).toFixed(decimals) + '%';
    }

    /**
     * 배율로 포맷팅
     * @param {number} multiplier - 배율 값 (2.5 = 2.5배)
     * @param {number} decimals - 소수점 자릿수
     * @returns {string} 포맷팅된 배율 문자열
     */
    static formatMultiplier(multiplier, decimals = 1) {
        if (typeof multiplier !== 'number' || isNaN(multiplier)) {
            return '1.0배';
        }
        return multiplier.toFixed(decimals) + '배';
    }

    /**
     * 문자열을 숫자로 파싱 (한글 단위 지원)
     * @param {string} str - 파싱할 문자열
     * @returns {number} 파싱된 숫자
     */
    static parse(str) {
        if (typeof str !== 'string') {
            return 0;
        }

        // 단위 제거 및 숫자 추출
        str = str.trim().replace(/,/g, '');

        const units = {
            '만': 10000,
            '억': 100000000,
            '조': 1000000000000,
            '경': 10000000000000000,
            '해': 100000000000000000000
        };

        for (const [unit, multiplier] of Object.entries(units)) {
            if (str.includes(unit)) {
                const num = parseFloat(str.replace(unit, ''));
                return num * multiplier;
            }
        }

        return parseFloat(str) || 0;
    }

    /**
     * 숫자를 콤팩트하게 포맷 (영문 단위)
     * @param {number} num - 포맷팅할 숫자
     * @returns {string} 포맷팅된 문자열
     */
    static formatCompact(num) {
        if (typeof num !== 'number' || isNaN(num)) {
            return '0';
        }

        const absNum = Math.abs(num);
        const sign = num < 0 ? '-' : '';

        if (absNum < 1000) {
            return sign + Math.floor(absNum).toString();
        }
        if (absNum < 1000000) {
            return sign + (absNum / 1000).toFixed(1) + 'K';
        }
        if (absNum < 1000000000) {
            return sign + (absNum / 1000000).toFixed(1) + 'M';
        }
        if (absNum < 1000000000000) {
            return sign + (absNum / 1000000000).toFixed(1) + 'B';
        }
        return sign + (absNum / 1000000000000).toFixed(1) + 'T';
    }
}

// 전역으로 사용 가능하도록 내보내기
window.NumberFormatter = NumberFormatter;
