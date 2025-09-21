// scripts/firebase-init.js
// ES module: initialize Firebase - replace config with your project's config
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBkRj2Rx6F4m1TsM18gxXCBeLHxyStwKhc",
  authDomain: "student-teacher1996.firebaseapp.com",
  projectId: "student-teacher1996",
  storageBucket: "student-teacher1996.firebasestorage.app",
  messagingSenderId: "441197587868",
  appId: "1:441197587868:web:4625cf628f152f7b312c59"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
