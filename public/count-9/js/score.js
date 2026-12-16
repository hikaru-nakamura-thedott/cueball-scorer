/**
 * score.js
 * カウントナインのスコア計算
 */

/**
 * ラック数
 */
export const FRAME_COUNT = 10;

/**
 * 配列を正規化する
 * - 数値以外は0
 * - 0～10の範囲に補正
 * - 必ず10件返す
 *
 * @param {Array<number|string>} frames
 * @returns {number[]}
 */
export function normalizeFrames(frames = []) {

    const normalized = [];

    for (let i = 0; i < FRAME_COUNT; i++) {

        const value = Number(frames[i] ?? 0);

        if (Number.isNaN(value)) {
            normalized.push(0);
            continue;
        }

        normalized.push(Math.min(10, Math.max(0, value)));

    }

    return normalized;

}

/**
 * 合計点を計算
 *
 * @param {Array<number|string>} frames
 * @returns {number}
 */
export function calculateTotal(frames = []) {

    return normalizeFrames(frames)
        .reduce((sum, score) => sum + score, 0);

}

/**
 * 平均点を計算
 *
 * 常に10ラックで割る
 *
 * @param {Array<number|string>} frames
 * @returns {number}
 */
export function calculateAverage(frames = []) {

    const total = calculateTotal(frames);

    return total / FRAME_COUNT;

}

/**
 * ベストスコアを取得
 *
 * @param {Array<Object>} scores
 * @returns {number}
 */
export function getBestScore(scores = []) {

    if (scores.length === 0) {
        return 0;
    }

    return Math.max(
        ...scores.map(score => score.totalScore ?? 0)
    );

}

/**
 * 平均スコアを取得
 *
 * @param {Array<Object>} scores
 * @returns {number}
 */
export function getAverageScore(scores = []) {

    if (scores.length === 0) {
        return 0;
    }

    const total = scores.reduce((sum, score) => {
        return sum + (score.totalScore ?? 0);
    }, 0);

    return total / scores.length;

}

/**
 * プレイ回数を取得
 *
 * @param {Array<Object>} scores
 * @returns {number}
 */
export function getPlayCount(scores = []) {

    return scores.length;

}

/**
 * スコアからクラスを取得
 *
 * @param {number} score
 * @returns {string}
 */
export function getScoreClass(score) {

    if (score >= 89) return "S";
    if (score >= 87) return "AAA";
    if (score >= 85) return "AA";
    if (score >= 81) return "A";
    if (score >= 77) return "BBB";
    if (score >= 71) return "BB";
    if (score >= 63) return "B";
    if (score >= 47) return "CCC";
    if (score >= 24) return "CC";
    return "C";

}
