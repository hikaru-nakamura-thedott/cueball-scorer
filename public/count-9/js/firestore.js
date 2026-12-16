/**
 * firestore.js
 * Firestore CRUD
 */

import {
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    query,
    orderBy,
    serverTimestamp,
    setDoc,
    getDoc
} from "https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js";

import { db, auth, APP_ID } from "./firebase.js";

// ==========================================
// Helper
// ==========================================

/**
 * ユーザーのゲーム履歴コレクションへの参照を取得
 */
const getGamesCollection = () => {
    if (!auth.currentUser) return null;
    const userId = auth.currentUser.uid;
    return collection(db, "artifacts", APP_ID, "users", userId, "games");
}

/**
 * ユーザーの目標スコア設定ドキュメントへの参照を取得
 */
const getTargetScoreDoc = () => {
    if (!auth.currentUser) return null;
    const userId = auth.currentUser.uid;
    return doc(db, "artifacts", APP_ID, "users", userId, "settings", "score");
}


function toFirestore(score) {
    return {
        frames: score.frames || [],
        totalScore: score.totalScore || 0,
        averageScore: score.averageScore || 0,
        memo: score.memo || ""
    };
}

// ==========================================
// スコア (Game)
// ==========================================

/**
 * スコア保存
 *
 * @param {Object} score
 */
export async function saveScore(score) {
    const gamesCollection = getGamesCollection();
    if (!gamesCollection) throw new Error("User not authenticated.");
    await addDoc(gamesCollection, {
        ...toFirestore(score),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    });
}

/**
 * スコア一覧取得
 *
 */
export async function getScores() {
    const gamesCollection = getGamesCollection();
    if (!gamesCollection) return [];

    const q = query(
        gamesCollection,
        orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));
}

/**
 * スコア更新
 *
 * @param {string} id
 * @param {Object} score
 */
export async function updateScore(id, score) {
    const gamesCollection = getGamesCollection();
    if (!gamesCollection) throw new Error("User not authenticated.");
    const ref = doc(gamesCollection, id);

    await updateDoc(ref, {
        ...toFirestore(score),
        updatedAt: serverTimestamp()
    });
}

/**
 * スコア削除
 *
 * @param {string} id
 */
export async function deleteScore(id) {
    const gamesCollection = getGamesCollection();
    if (!gamesCollection) throw new Error("User not authenticated.");
    const ref = doc(gamesCollection, id);
    await deleteDoc(ref);
}

// ==========================================
// 目標スコア (Settings)
// ==========================================

/**
 * 目標スコア保存
 *
 * @param {number} score
 */
export async function saveTargetScore(score) {
    const targetScoreDoc = getTargetScoreDoc();
    if (!targetScoreDoc) throw new Error("User not authenticated.");
    await setDoc(targetScoreDoc, { score });
}

/**
 * 目標スコア取得
 *
 * @returns {number|null}
 */
export async function getTargetScore() {
    const targetScoreDoc = getTargetScoreDoc();
    if (!targetScoreDoc) return null;
    const snapshot = await getDoc(targetScoreDoc);

    if (!snapshot.exists()) {
        return null;
    }

    return snapshot.data().score;
}
