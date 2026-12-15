import { auth } from "./firebase.js";
import { signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-auth.js";

/**
 * 匿名認証を行い、ユーザーセッションを確立する
 * @returns {Promise<User>} 認証されたユーザーオブジェクトを解決するPromise
 */
export function initializeAuth() {
    return new Promise((resolve, reject) => {
        onAuthStateChanged(auth, (user) => {
            if (user) {
                // 既にサインイン済み
                console.log("Signed in as:", user.uid);
                resolve(user);
            } else {
                // 未サインインの場合、匿名でサインインを試みる
                signInAnonymously(auth)
                    .then((userCredential) => {
                        console.log("Signed in anonymously as:", userCredential.user.uid);
                        // onAuthStateChangedが再度トリガーされるのを待たずに解決
                        // resolve(userCredential.user);
                    })
                    .catch((error) => {
                        console.error("Anonymous sign-in failed:", error);
                        reject(error);
                    });
            }
        });
    });
}
