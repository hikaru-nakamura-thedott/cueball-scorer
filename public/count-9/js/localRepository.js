/**
 * localRepository.js
 *
 * ローカルストレージを利用したスコア管理
 * Firestore版と同じインターフェースを提供する
 */

const SCORES_KEY = "count9-scores";
const TARGET_SCORE_KEY = "count9-target-score";

/**
 * 保存データを取得
 *
 * @returns {Array}
 */
function load() {
    const json = localStorage.getItem(SCORES_KEY);

    if (!json) {
        return [];
    }

    try {
        return JSON.parse(json);
    } catch (error) {
        console.error("localStorage parse error", error);
        return [];
    }
}

/**
 * 保存
 *
 * @param {Array} scores
 */
function save(scores) {
    localStorage.setItem(
        SCORES_KEY,
        JSON.stringify(scores)
    );
}

/**
 * スコア保存
 *
 * @param {Object} score
 */
export async function saveScore(score) {
    const scores = load();
    const item = {
        id: crypto.randomUUID(),
        ...score,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    scores.unshift(item);
    save(scores);
    return item;
}

/**
 * スコア一覧取得
 *
 * @returns {Array}
 */
export async function getScores() {
    const scores = load();
    // 念のため保存順（降順）にソート
    scores.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return scores;
}

/**
 * スコア更新
 *
 * @param {string} id
 * @param {Object} score
 */
export async function updateScore(id, score) {
    const scores = load();
    const index = scores.findIndex(item => item.id === id);
    if (index === -1) {
        throw new Error("Score not found");
    }
    scores[index] = {
        ...scores[index],
        ...score,
        updatedAt: new Date().toISOString()
    };
    save(scores);
    return scores[index];
}

/**
 * スコア削除
 *
 * @param {string} id
 */
export async function deleteScore(id) {
    const scores = load();
    const filtered = scores.filter(item => item.id !== id);
    save(filtered);
}

/**
 * 全件削除
 * （デバッグ用）
 */
export async function clearScores() {
    localStorage.removeItem(SCORES_KEY);
}

/**
 * 目標スコア保存
 *
 * @param {number} score
 */
export async function saveTargetScore(score) {
    localStorage.setItem(
        TARGET_SCORE_KEY,
        String(score)
    );
}

/**
 * 目標スコア取得
 *
 * @returns {number|null}
 */
export async function getTargetScore() {
    const value = localStorage.getItem(
        TARGET_SCORE_KEY
    );
    if (value == null) {
        return null;
    }
    return Number(value);
}
