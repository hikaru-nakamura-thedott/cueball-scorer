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
    apiKey: "AIzaSyC5d8CAhB0_N2XenQlMuxctjaYueBDiuv0",
    authDomain: "cueball-scorer.firebaseapp.com",
    projectId: "cueball-scorer",
    storageBucket: "cueball-scorer.firebasestorage.app",
    messagingSenderId: "501459684459",
    appId: "1:501459684459:web:307329cbb788b0b780f52e",
    measurementId: "G-1657CWMX1L"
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
