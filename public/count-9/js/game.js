// ==========================================
// game.js
// カウントナイン ゲーム進行
// ==========================================

import { renderScoreTable } from "./scoreTable.js";

// ==========================================
// DOM
// ==========================================

const scoreTable = document.getElementById("current-score-table");
const currentScoreLabel = document.getElementById("current-score");
const frameScoreLabel = document.getElementById("frame-score");

const missButton = document.getElementById("btn-miss");
const runOutButton = document.getElementById("btn-runout");
const backFrameButton = document.getElementById("btn-undo-frame");
// ==========================================
// State
// ==========================================

const game = {
    currentFrame: 0,
    missCount: 0,
    misses: Array(10).fill(0),
    frames: Array(10).fill(null),
    totalScore: 0
};

// ==========================================
// 初期化
// ==========================================

export function initializeGame() {
    bindEvents();
    startGame();
}
export function startGame() {
    game.currentFrame = 0;
    game.missCount = 0;
    game.frames = Array(10).fill(null);
    game.misses = Array(10).fill(0);
    game.totalScore = 0;
    render();
}

// ==========================================
// Event
// ==========================================

function bindEvents() {
    missButton.addEventListener("click", onMiss);
    runOutButton.addEventListener("click", onRunOut);
    backFrameButton.addEventListener("click",onBackFrame);
}

function onMiss() {
    if (isFinished()) {
        return;
    }

    // 予期せぬ10回以上のクリックを防止
    if (game.missCount >= 10) {
        return;
    }

    game.missCount++;
    if (game.missCount >= 10) {
        finishFrame(0);
        return;
    }

    render();
}

function onRunOut() {

    if (isFinished()) {
        return;
    }

    const score = 10 - game.missCount;

    finishFrame(score);

}

// ==========================================
// Frame
// ==========================================

function finishFrame(score) {

    game.frames[game.currentFrame] = score;
    game.misses[game.currentFrame] = game.missCount;
    game.totalScore += score;
    game.currentFrame++;
    game.missCount = 0;

    render();

    if (isFinished()) {
        dispatchFinished();
    }

}

// ==========================================
// 判定
// ==========================================

function isFinished() {

    return game.currentFrame >= 10;

}

// ==========================================
// 描画
// ==========================================

function render() {

    renderScoreTable(
        scoreTable,
        game.frames,
        game.currentFrame
    );

    currentScoreLabel.textContent = game.totalScore;

    frameScoreLabel.textContent =
        10 - game.missCount;

}

// ==========================================
// フレームを一つ戻す
// ==========================================

function onBackFrame() {

    if (game.currentFrame === 0 && game.missCount === 0) {
        return; // 第1フレームでミスも記録されていない場合は何もしない
    }

    if (game.missCount > 0) {
        // 現在のフレームのミスを1つ減らす
        game.missCount--;
    } else {
    // ミスが0の場合は、前のフレームに戻る
        game.currentFrame--;

        const lastScore = game.frames[game.currentFrame];
        game.totalScore -= lastScore;
        game.frames[game.currentFrame] = null;

        game.missCount =
            game.misses[game.currentFrame];

        // 10回目のミスでフレームが終了していた場合、戻った直後の状態は「9ミスの状態」とする
        if (game.missCount >= 10) {
            game.missCount = 9;
        }
    }

    render();

}

// ==========================================
// Game Finished
// ==========================================

function dispatchFinished() {
    document.dispatchEvent(
        new CustomEvent("gameFinished", {
            detail: getCurrentGame()
        })
    );
}

// ==========================================
// Getter
// ==========================================
export function getCurrentGame() {
    return {
        currentFrame: game.currentFrame,
        missCount: game.missCount,
        frames: [...game.frames],
        totalScore: game.totalScore
    };
}
