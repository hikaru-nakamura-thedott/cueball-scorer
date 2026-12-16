/**
 * repository.js
 * データ永続化層
 * 認証状態に応じて、FirestoreまたはLocalStorageに処理を委譲する
 */

import * as firestore from "./firestore.js";
import * as local from "./localRepository.js";

let repository;

/**
 * リポジトリを初期化する
 * @param {boolean} useFirestore - Firestoreを使用するかどうか
 */
export function initializeRepository(useFirestore = true) {
    if (useFirestore) {
        repository = firestore;
        console.log("Using Firestore repository.");
    } else {
        repository = local;
        console.log("Using localStorage repository.");
    }
}

/**
 * 現在使用しているリポジトリの名前を取得する
 * @returns {string}
 */
export function getRepositoryName() {
    return repository === firestore ? "Firestore" : "LocalStorage";
}

// ==========================================
// Delegate to repository
// ==========================================

export function saveScore(score) {
    return repository.saveScore(score);
}

export function getScores() {
    return repository.getScores();
}

export function deleteScore(id) {
    return repository.deleteScore(id);
}

export function saveTargetScore(score) {
    return repository.saveTargetScore(score);
}

export function getTargetScore() {
    return repository.getTargetScore();
}
