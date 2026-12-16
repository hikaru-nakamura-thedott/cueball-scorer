// ==========================================
// history.js
// 履歴画面描画
// ==========================================

import { getScoreClass } from "./score.js";
import { renderScoreTable } from "./scoreTable.js";

/**
 * 履歴一覧を描画
 *
 * @param {Array} scores
 * @param {HTMLElement} historyList
 * @param {number} targetScore
 */
export function renderHistory(scores, historyList, targetScore = 80) {

    historyList.innerHTML = "";

    if (scores.length === 0) {
        historyList.innerHTML = `
            <div class="card">
                <p>まだ記録がありません。</p>
            </div>
        `;
        return;
    }

    scores.forEach(score => {

        const card = document.createElement("div");
        card.className = "history-item";

        card.innerHTML = `
            <div class="history-summary">

                <span class="history-date">
                    ${formatDate(score.createdAt)}
                </span>

                <span class="history-score ${score.totalScore < targetScore ? 'is-below-target' : ''}">
                    ${score.totalScore}点 (${getScoreClass(score.totalScore)})
                </span>

                <span class="history-average">
                    平均 ${Number(score.averageScore).toFixed(1)}
                </span>

                <button
                    class="history-delete-button"
                    data-id="${score.id}"
                    title="削除">
                    🗑
                </button>

            </div>

            <table class="score-table history-score-table"></table>
        `;

        const table = card.querySelector(".history-score-table");

        renderScoreTable(
            table,
            score.frames || []
        );

        historyList.appendChild(card);

    });

}

/**
 * 日付表示
 */
function formatDate(value) {

    if (!value) {
        return "-";
    }

    // FirestoreのTimestamp型対策
    let date;
    if (value && typeof value.toDate === 'function') {
        date = value.toDate();
    } else {
        date = new Date(value);
    }

    const yyyy = date.getFullYear();
    const MM = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const hh = String(date.getHours()).padStart(2, "0");
    const mm = String(date.getMinutes()).padStart(2, "0");

    return `${yyyy}/${MM}/${dd} ${hh}:${mm}`;

}
