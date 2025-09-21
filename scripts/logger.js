// scripts/logger.js
// App-level action logging to Firestore for audit/debug
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";
import { db } from "./firebase-init.js";

async function logAction(userId, role, action, meta = {}) {
  try {
    await addDoc(collection(db, "logs"), {
      userId: userId || null,
      role: role || "unknown",
      action,
      meta,
      ts: serverTimestamp()
    });
    // also mirror to console for local debugging
    console.info(`[LOG] ${action}`, { userId, role, meta });
  } catch (err) {
    console.error("Failed to write log:", err);
  }
}

export { logAction };
