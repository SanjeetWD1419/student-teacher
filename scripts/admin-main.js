// scripts/admin-main.js
import { auth } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js";
import { addTeacher, searchTeachers, updateTeacher, deleteTeacher } from "./db.js";
import { logAction } from "./logger.js";

const btnAddTeacher = document.getElementById("btn-add-teacher");
const allTeachersDiv = document.getElementById("all-teachers");
const pendingDiv = document.getElementById("pending-students");

btnAddTeacher?.addEventListener("click", async ()=>{
  const name = document.getElementById("t-name").value.trim();
  const dept = document.getElementById("t-dept").value.trim();
  const subj = document.getElementById("t-subj").value.trim().split(",").map(s=>s.trim());
  if (!name) return alert("Name required");
  const admin = auth.currentUser;
  try {
    const id = await addTeacher({name, department:dept, subjects:subj}, admin?.uid);
    alert("Teacher added: " + id);
    await refreshTeachers();
  } catch (err) {
    console.error(err); alert(err.message);
  }
});

async function refreshTeachers(){
  const list = await searchTeachers("");
  renderTeachers(list);
}

function renderTeachers(list){
  if (!list || list.length === 0) { allTeachersDiv.innerHTML = "<div class='small'>No teachers</div>"; return; }
  const table = document.createElement("table");
  table.className = "table";
  table.innerHTML = `<thead><tr><th>Name</th><th>Dept</th><th>Subjects</th><th>Actions</th></tr></thead>`;
  const tbody = document.createElement("tbody");
  list.forEach(t=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${t.name}</td><td>${t.department||""}</td><td>${(t.subjects||[]).join(", ")}</td>
      <td>
        <button data-id="${t.id}" class="btn edit">Edit</button>
        <button data-id="${t.id}" class="btn ghost delete">Delete</button>
      </td>`;
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  allTeachersDiv.innerHTML = ""; allTeachersDiv.appendChild(table);

  document.querySelectorAll(".delete").forEach(b=>b.addEventListener("click", async (e)=>{
    if(!confirm("Delete teacher?")) return;
    await deleteTeacher(b.dataset.id, auth.currentUser?.uid);
    refreshTeachers();
  }));
  document.querySelectorAll(".edit").forEach(b=>b.addEventListener("click", async (e)=>{
    const newName = prompt("New name:");
    if (!newName) return;
    await updateTeacher(b.dataset.id, { name: newName }, auth.currentUser?.uid);
    refreshTeachers();
  }));
}

// auth check
onAuthStateChanged(auth, user=>{
  if (!user) {
    alert("Please login as admin");
    window.location.href = "index.html";
  } else {
    logAction(user.uid, "admin", "openAdmin");
    refreshTeachers();
  }
});
