// scripts/auth.js
import { auth } from "./firebase-init.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js";
import { logAction } from "./logger.js";

async function register(email, password, profile) {
  const userCred = await createUserWithEmailAndPassword(auth, email, password);
  const uid = userCred.user.uid;
  // on success, log action (profile contains role: 'student'|'teacher'|'admin')
  await logAction(uid, profile.role, "register", {email});
  return { uid, profile };
}

async function login(email, password) {
  const userCred = await signInWithEmailAndPassword(auth, email, password);
  const uid = userCred.user.uid;
  await logAction(uid, "unknown", "login", {email});
  return userCred.user;
}

async function logout() {
  await signOut(auth);
}

export { register, login, logout };
