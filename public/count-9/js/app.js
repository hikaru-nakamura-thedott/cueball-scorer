// ==========================================
// app.js
// アプリケーション制御
// ==========================================

import * as repository from "./repository.js";
import { initializeGame, startGame } from "./game.js";
import { renderHistory } from "./history.js";
import { initializeAuth } from "./auth.js";
import { getScoreClass } from "./score.js";

// ==========================================
// DOM
// ==========================================

const screens = {
    register: document.getElementById("register-screen"),
    history: document.getElementById("history-screen")
};

const navButtons = {
    register: document.getElementById("nav-register"),
    history: document.getElementById("nav-history")
};

const historyList = document.getElementById("history-list");

const targetScoreInput = document.getElementById("target-score");
const saveTargetScoreButton = document.getElementById("save-target-score");

// ==========================================
// 初期化
// ==========================================

document.addEventListener("DOMContentLoaded", init);

async function init() {
    try {
        await initializeAuth();
        await initializeApplication(true); // Firestoreを使用
    } catch (error) {
        console.error("Authentication failed, falling back to localStorage.", error);
        await initializeApplication(false); // LocalStorageを使用
    }
}

async function initializeApplication(useFirestore) {

    repository.initializeRepository(useFirestore);
    console.log(
        "Repository:",
        repository.getRepositoryName()
    );
    bindEvents();
    initializeGame();
    document.addEventListener(
        "gameFinished",
        onGameFinished
    );
    await refresh();
    showScreen("register");

}

// ==========================================
// Event
// ==========================================

function bindEvents() {
    navButtons.register.addEventListener(
        "click",
        () => {
            showScreen("register");
            startGame();
        }
    );

    navButtons.history.addEventListener(
        "click",
        async () => {
            await refresh();
            showScreen("history");
        }
    );

    historyList.addEventListener(
        "click",
        onHistoryClick
    );

    saveTargetScoreButton.addEventListener("click", async () => {
        const val = parseInt(targetScoreInput.value, 10);
        if(!isNaN(val)) {
            await repository.saveTargetScore(val);
            alert("目標スコアを保存しました。");
            await refresh();
        }
    });

}

// ==========================================
// ゲーム終了
// ==========================================

async function onGameFinished(event) {
    const game = event.detail;
    const score = {
        frames: [...game.frames],
        totalScore: game.totalScore,
        averageScore: game.totalScore / 10,
        memo: document.getElementById("memo").value.trim(),
        createdAt: new Date().toISOString()
    };
    try {
        await repository.saveScore(score);
        alert("保存しました。");
        startGame();
        await refresh();
        showScreen("history");
    } catch (error) {
        console.error(error);
        alert("保存に失敗しました。");
    }

}

// ==========================================
// 共通画面更新
// ==========================================

async function refresh() {
    // 目標スコアの取得
    const targetScore = await repository.getTargetScore();
    const targetScoreValue = targetScore || 80;

    const scores = await repository.getScores();
    renderHistory(scores, historyList, targetScoreValue);
    renderSummary(scores);

    // 目標スコアの反映
    if(targetScoreInput) {
        targetScoreInput.value = targetScoreValue;
    }
}

// ==========================================
// サマリー表示
// ==========================================

function renderSummary(scores) {
    const bestScoreValueEl = document.getElementById("best-score-value");
    const averageScoreValueEl = document.getElementById("average-score-value");
    const bestScoreClassEl = document.getElementById("best-score-class");
    const averageScoreClassEl = document.getElementById("average-score-class");

    if (scores.length === 0) {
        bestScoreValueEl.textContent = "--";
        averageScoreValueEl.textContent = "--";
        bestScoreClassEl.textContent = "--";
        averageScoreClassEl.textContent = "--";
        return;
    }

    const totalScores = scores.map(s => s.totalScore);
    const bestScore = Math.max(...totalScores);
    const averageScore = totalScores.reduce((sum, score) => sum + score, 0) / scores.length;

    bestScoreValueEl.textContent = bestScore;
    averageScoreValueEl.textContent = averageScore.toFixed(1);

    bestScoreClassEl.textContent = getScoreClass(bestScore);
    averageScoreClassEl.textContent = getScoreClass(averageScore);
}


// ==========================================
// 画面切替
// ==========================================

function showScreen(screenName) {

    Object.values(screens).forEach(screen => {
        screen.classList.add("hidden");
    });

    Object.values(navButtons).forEach(button => {
        button.classList.remove("active");
    });

    screens[screenName].classList.remove("hidden");
    navButtons[screenName].classList.add("active");
}

/**
 * 履歴クリック
 *
 * @param {MouseEvent} event
 */
async function onHistoryClick(event) {

    const deleteButton = event.target.closest(
        ".history-delete-button"
    );

    if (!deleteButton) {
        return;
    }

    const id = deleteButton.dataset.id;

    if (!window.confirm("このスコアを削除しますか？")) {
        return;
    }

    await repository.deleteScore(id);
    await refresh();

}
