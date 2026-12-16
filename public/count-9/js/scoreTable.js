// ==========================================
// scoreTable.js
// スコアテーブル描画
// ==========================================

/**
 * スコアテーブルを描画
 *
 * @param {HTMLTableElement} table
 * @param {number[]} frames
 * @param {number} currentFrame
 */
export function renderScoreTable(
    table,
    frames,
    currentFrame = -1
) {

    table.innerHTML = "";

    const thead = document.createElement("thead");
    const tbody = document.createElement("tbody");

    const headRow = document.createElement("tr");
    const scoreRow = document.createElement("tr");

    for (let i = 0; i < 10; i++) {

        // Frame番号
        const th = document.createElement("th");
        th.textContent = i + 1;

        // Score
        const td = document.createElement("td");
        td.textContent =
            (frames && frames[i] != null)
                ? frames[i]
                : "";

        // プレイ中フレーム
        if (i === currentFrame) {
            th.classList.add("current-frame");
            td.classList.add("current-frame");
        }

        headRow.appendChild(th);
        scoreRow.appendChild(td);

    }

    thead.appendChild(headRow);
    tbody.appendChild(scoreRow);

    table.appendChild(thead);
    table.appendChild(tbody);

}
