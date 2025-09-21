// scripts/db.js
// Firestore CRUD operations: users, teachers, appointments, messages
import { db } from "./firebase-init.js";
import { collection, addDoc, doc, setDoc, getDoc, getDocs, query, where, updateDoc, deleteDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";
import { logAction } from "./logger.js";

/* Collections:
 - users (uid) {name,email,role,approved:boolean,department,...}
 - teachers (auto id) {name,department,subjects,createdBy, ...}
 - appointments (auto id) {studentId, teacherId, datetime, purpose, status:pending/approved/cancelled, ts}
 - messages (auto id) {fromId,toId,content,ts}
 - logs (used by logger.js)
*/

async function createUserProfile(uid, profile) {
  const ref = doc(db, "users", uid);
  await setDoc(ref, { ...profile, createdAt: serverTimestamp() });
  await logAction(uid, profile.role, "createUserProfile", {});
}

async function addTeacher(teacherObj, adminId) {
  const col = collection(db, "teachers");
  const docRef = await addDoc(col, { ...teacherObj, createdBy: adminId, createdAt: serverTimestamp() });
  await logAction(adminId, "admin", "addTeacher", {teacherId: docRef.id});
  return docRef.id;
}

async function updateTeacher(teacherId, updates, actorId) {
  const ref = doc(db, "teachers", teacherId);
  await updateDoc(ref, updates);
  await logAction(actorId, "admin", "updateTeacher", {teacherId, updates});
}

async function deleteTeacher(teacherId, actorId) {
  const ref = doc(db, "teachers", teacherId);
  await deleteDoc(ref);
  await logAction(actorId, "admin", "deleteTeacher", {teacherId});
}

async function searchTeachers(qText) {
  // Simple search by name or department (client-side filter after query)
  const snap = await getDocs(collection(db, "teachers"));
  const results = [];
  snap.forEach(d => {
    const data = d.data();
    if (!qText) results.push({ id: d.id, ...data });
    else if ((data.name && data.name.toLowerCase().includes(qText)) || (data.department && data.department.toLowerCase().includes(qText)) ) {
      results.push({ id: d.id, ...data });
    }
  });
  return results;
}

async function bookAppointment(appointment, studentId) {
  const col = collection(db, "appointments");
  const docRef = await addDoc(col, { ...appointment, studentId, status: "pending", createdAt: serverTimestamp() });
  await logAction(studentId, "student", "bookAppointment", {appointmentId: docRef.id});
  return docRef.id;
}

async function updateAppointment(appointmentId, updates, actorId, role) {
  const ref = doc(db, "appointments", appointmentId);
  await updateDoc(ref, updates);
  await logAction(actorId, role, "updateAppointment", {appointmentId, updates});
}

async function getAppointmentsForUser(userId, role) {
  const coll = collection(db, "appointments");
  const snap = await getDocs(coll);
  const arr = [];
  snap.forEach(d => {
    const data = d.data();
    if (role === "student" && data.studentId === userId) arr.push({ id: d.id, ...data });
    else if (role === "teacher" && data.teacherId === userId) arr.push({ id: d.id, ...data });
    else if (role === "admin") arr.push({ id: d.id, ...data });
  });
  return arr;
}

async function sendMessage(msgObj) {
  const col = collection(db, "messages");
  const docRef = await addDoc(col, { ...msgObj, ts: serverTimestamp() });
  await logAction(msgObj.fromId, msgObj.role || "unknown", "sendMessage", {msgId: docRef.id});
  return docRef.id;
}

export {
  createUserProfile, addTeacher, updateTeacher, deleteTeacher,
  searchTeachers, bookAppointment, updateAppointment, getAppointmentsForUser, sendMessage
};
