// scripts/teacher-main.js
import { auth } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js";
import { getAppointmentsForUser, updateAppointment } from "./db.js";
import { logAction } from "./logger.js";

async function refreshAppointments(uid){
  const list = await getAppointmentsForUser(uid, "teacher");
  const container = document.getElementById("appointments");
  if (!list.length) { container.innerHTML = "<div class='small'>No appointments yet</div>"; return; }
  const table = document.createElement("table"); table.className = "table";
  table.innerHTML = `<thead><tr><th>Student</th><th>Datetime</th><th>Purpose</th><th>Status</th><th>Action</th></tr></thead>`;
  const tbody = document.createElement("tbody");
  list.forEach(a=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${a.studentId}</td><td>${a.datetime}</td><td>${a.purpose}</td><td><span class="status-pill ${a.status==='approved'?'status-approved':'status-pending'}">${a.status}</span></td>
      <td>
       <button data-id="${a.id}" class="btn approve">Approve</button>
       <button data-id="${a.id}" class="btn ghost cancel">Cancel</button>
      </td>`;
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  container.innerHTML = ""; container.appendChild(table);

  document.querySelectorAll(".approve").forEach(b=>b.addEventListener("click", async ()=>{
    await updateAppointment(b.dataset.id, { status: "approved" }, auth.currentUser?.uid, "teacher");
    await refreshAppointments(auth.currentUser.uid);
  }));
  document.querySelectorAll(".cancel").forEach(b=>b.addEventListener("click", async ()=>{
    await updateAppointment(b.dataset.id, { status: "cancelled" }, auth.currentUser?.uid, "teacher");
    await refreshAppointments(auth.currentUser.uid);
  }));
}

onAuthStateChanged(auth, user=>{
  if (!user) {
    alert("Please login as teacher");
    window.location.href = "index.html";
  } else {
    logAction(user.uid, "teacher", "openTeacherDashboard");
    refreshAppointments(user.uid);
  }
});
