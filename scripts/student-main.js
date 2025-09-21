// scripts/student-main.js
import { auth } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js";
import { getAppointmentsForUser, searchTeachers, bookAppointment } from "./db.js";
import { logAction } from "./logger.js";

const btnSearch = document.getElementById("btn-search");
const searchText = document.getElementById("search-text");

async function refreshMyAppointments(uid){
  const arr = await getAppointmentsForUser(uid, "student");
  const c = document.getElementById("my-appointments");
  if (!arr.length) { c.innerHTML = "<div class='small'>No appointments</div>"; return; }
  const table = document.createElement("table"); table.className="table";
  table.innerHTML = `<thead><tr><th>Teacher</th><th>DateTime</th><th>Purpose</th><th>Status</th></tr></thead>`;
  const tbody = document.createElement("tbody");
  arr.forEach(a=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${a.teacherId}</td><td>${a.datetime}</td><td>${a.purpose}</td><td>${a.status}</td>`;
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  c.innerHTML = ""; c.appendChild(table);
}

btnSearch?.addEventListener("click", async ()=>{
  const q = searchText.value.trim().toLowerCase();
  const results = await searchTeachers(q);
  renderResults(results);
});

function renderResults(list){
  const c = document.getElementById("search-results");
  if (!list.length) { c.innerHTML = "<div class='small'>No results</div>"; return; }
  const table = document.createElement("table"); table.className = "table";
  table.innerHTML = `<thead><tr><th>Name</th><th>Dept</th><th>Subjects</th><th>Action</th></tr></thead>`;
  const tbody = document.createElement("tbody");
  list.forEach(t=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${t.name}</td><td>${t.department||""}</td><td>${(t.subjects||[]).join(", ")}</td>
      <td><button data-id="${t.id}" class="btn book">Book</button></td>`;
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  c.innerHTML = ""; c.appendChild(table);
  document.querySelectorAll(".book").forEach(b=>b.addEventListener("click", ()=>bookFlow(b.dataset.id)));
}

async function bookFlow(teacherId){
  const datetime = prompt("Enter datetime (e.g. 2025-10-01 14:30):");
  if (!datetime) return;
  const purpose = prompt("Purpose:");
  if (!purpose) return;
  const user = auth.currentUser;
  if (!user) return alert("Please login");
  await bookAppointment({teacherId, datetime, purpose}, user.uid);
  alert("Requested. Wait for approval.");
  refreshMyAppointments(user.uid);
}

onAuthStateChanged(auth, user=>{
  if (!user) { alert("Login as student"); window.location.href="index.html"; }
  else {
    logAction(user.uid, "student", "openStudent");
    refreshMyAppointments(user.uid);
  }
});
