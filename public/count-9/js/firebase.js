/**
 * firebase.js
 * Firebase 初期化
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-auth.js";


/**
 * Firebase設定
*
* TODO:
* Firebaseコンソールから取得した設定値に置き換える
*/
const APP_ID = "count9-scorer-app";
const firebaseConfig = {
    apiKey: "AIzaSyDkwHSam9AYjgxXqmbzZa63KAr2eY5W_28",
    authDomain: "bowlards-scorer-a18b6.firebaseapp.com",
    projectId: "bowlards-scorer-a18b6",
    storageBucket: "bowlards-scorer-a18b6.firebasestorage.app",
    messagingSenderId: "790236085684",
    appId: "1:790236085684:web:2fe09c220c44fbd396c6e1"
};


/**
 * Firebase App
 */
const app = initializeApp(firebaseConfig);

/**
 * Firestore
 */
const db = getFirestore(app);

/**
 * Auth
 */
const auth = getAuth(app);

export { app, db, auth, APP_ID };
