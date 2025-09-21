// scripts/index-main.js
import { auth } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js";
import { register as authRegister, login as authLogin } from "./auth.js";
import { createUserProfile, searchTeachers, bookAppointment } from "./db.js";
import { logAction } from "./logger.js";
import { formatDateInputLocal } from "./util.js";

const btnRegister = document.getElementById("btn-register");
const btnLogin = document.getElementById("btn-login");
const teacherList = document.getElementById("teacher-list");
const authActions = document.getElementById("auth-actions");
const btnSearch = document.getElementById("btn-search");
const searchText = document.getElementById("search-text");

btnRegister?.addEventListener("click", async () => {
  const name = document.getElementById("reg-name").value.trim();
  const email = document.getElementById("reg-email").value.trim();
  const password = document.getElementById("reg-password").value;
  const role = document.getElementById("reg-role").value;
  if (!email || !password || !name) return alert("Please complete registration fields");
  try {
    const { uid } = await authRegister(email, password, { role });
    await createUserProfile(uid, { name, email, role, approved: role === "student" ? true : false });
    alert("Registered. Verified by admin if teacher.");
  } catch (err) {
    console.error(err); alert(err.message);
  }
});

btnLogin?.addEventListener("click", async () => {
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  try {
    const user = await authLogin(email, password);
    alert("Logged in: " + user.email);
    // page will react to auth state change
  } catch (err) {
    console.error(err);
    alert(err.message);
  }
});

btnSearch?.addEventListener("click", async () => {
  const q = searchText.value.trim().toLowerCase();
  const results = await searchTeachers(q);
  renderTeachers(results);
});

function renderTeachers(list){
  teacherList.innerHTML = "";
  if (list.length === 0) {
    teacherList.innerHTML = "<div class='small'>No teachers found</div>";
    return;
  }
  const table = document.createElement("table");
  table.className = "table";
  table.innerHTML = `<thead><tr><th>Name</th><th>Department</th><th>Subjects</th><th>Action</th></tr></thead>`;
  const tbody = document.createElement("tbody");
  list.forEach(t=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${t.name}</td><td>${t.department||""}</td><td>${(t.subjects||[]).join(", ")}</td>
      <td><button data-id="${t.id}" class="btn book-btn">Book</button></td>`;
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  teacherList.appendChild(table);

  document.querySelectorAll(".book-btn").forEach(b=>{
    b.addEventListener("click", ()=>openBookModal(b.dataset.id));
  });
}

async function openBookModal(teacherId){
  // simple prompt flow
  const datetime = prompt("Enter appointment date/time (ISO or local, e.g. 2025-10-01 14:30):");
  if (!datetime) return;
  const purpose = prompt("Purpose of appointment:");
  if (!purpose) return;
  // get current user
  const user = auth.currentUser;
  if (!user) return alert("Please login to book");
  const appointment = {
    teacherId,
    datetime,
    purpose
  };
  try {
    const id = await bookAppointment(appointment, user.uid);
    alert("Appointment requested. ID: " + id);
  } catch (err) {
    console.error(err); alert(err.message);
  }
}

// update UI based on auth state
onAuthStateChanged(auth, (user) => {
  if (user) {
    // show simple menu
    authActions.innerHTML = `<div class="small">Signed in: ${user.email} <a href="student.html" class="btn ghost" style="margin-left:10px">Dashboard</a></div>`;
    logAction(user.uid, "unknown", "viewIndex");
  } else {
    authActions.innerHTML = `<a href="index.html" class="btn ghost">Home</a>`;
  }
});
