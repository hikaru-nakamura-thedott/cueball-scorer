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

const resultModal = document.getElementById("modal-result");
const modalFinalScore = document.getElementById("modal-final-score");
const modalFinalClass = document.getElementById("modal-final-class");
const modalFinalAverage = document.getElementById("modal-final-average");
const btnResultContinue = document.getElementById("btn-result-continue");
const btnResultHistory = document.getElementById("btn-result-history");

let pendingResult = null;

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

    btnResultContinue.addEventListener("click", async () => {
        await savePendingResultAndNavigate("register");
    });

    btnResultHistory.addEventListener("click", async () => {
        await savePendingResultAndNavigate("history");
    });

}

// ==========================================
// ゲーム終了
// ==========================================

async function onGameFinished(event) {
    const game = event.detail;
    pendingResult = {
        frames: [...game.frames],
        totalScore: game.totalScore,
        averageScore: game.totalScore / 10,
        memo: document.getElementById("memo").value.trim(),
        createdAt: new Date().toISOString()
    };

    openResultModal(pendingResult);
}

function openResultModal(score) {
    modalFinalScore.textContent = score.totalScore;
    modalFinalClass.textContent = getScoreClass(score.totalScore);
    modalFinalAverage.textContent = Number(score.averageScore).toFixed(1);

    resultModal.classList.add("active");
    resultModal.setAttribute("aria-hidden", "false");
}

function closeResultModal() {
    resultModal.classList.remove("active");
    resultModal.setAttribute("aria-hidden", "true");
}

async function savePendingResultAndNavigate(screenName) {
    if (!pendingResult) {
        closeResultModal();
        return;
    }

    try {
        await repository.saveScore(pendingResult);
        pendingResult = null;
        closeResultModal();

        document.getElementById("memo").value = "";
        startGame();
        await refresh();

        if (screenName === "history") {
            showScreen("history");
            return;
        }

        showScreen("register");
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
