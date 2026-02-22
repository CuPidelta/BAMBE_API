// Prevents the script from kicking you out while you are on the login page
const isLoginPage = window.location.pathname.includes("login.html");

if (!isLoginPage && localStorage.getItem("isLoggedIn") !== "true") {
  window.location.replace("login.html");
}

const API_URL = "http://localhost:3000/students";
const studentList = document.getElementById("studentList");
const addBtn = document.getElementById("addBtn");

let editMode = false;
let currentEditId = null;

// Load Students 
async function fetchStudents() {
 
  if (!studentList) return;

  try {
    const res = await fetch(API_URL);
    const students = await res.json();

    studentList.innerHTML = "";
    students.forEach((student) => {
      const li = document.createElement("li");
      const isDeleted = student.is_deleted === 1;

      if (isDeleted) {
        li.classList.add("soft-deleted");
      }

      li.innerHTML = `
                <span style="${isDeleted ? "text-decoration: line-through; color: #94a3b8;" : ""}">
                    ${student.name} - ${student.course} (Year ${student.year})
                    ${isDeleted ? "<small style='text-decoration: none; font-weight: bold;'> [DELETED]</small>" : ""}
                </span>
                <div class="actions">
                    ${
                      !isDeleted
                        ? `
                        <button class="edit-btn" onclick="prepareEdit(${student.id}, '${student.name}', '${student.course}', ${student.year})">Edit</button>
                        <button class="delete-btn" onclick="deleteStudent(${student.id})">Delete</button>
                        `
                        : `<span style="color: #ef4444; font-size: 0.8em; font-weight: 600;">No longer active</span>`
                    }
                </div>
            `;
      studentList.appendChild(li);
    });
  } catch (err) {
    console.error("Failed to fetch students.", err);
  }
}

//  Add or Update Student 
if (addBtn) {
  addBtn.addEventListener("click", async () => {
    const name = document.getElementById("studentName").value;
    const course = document.getElementById("courseSelect").value;
    const rawYear = document.getElementById("yearSelect").value;

    if (!name || !course || !rawYear) return alert("Fill all fields");

    const year = parseInt(rawYear.replace("Year ", ""));
    const studentData = { name, course, year };

    try {
      if (editMode) {
        await fetch(`${API_URL}/${currentEditId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(studentData),
        });
        resetForm();
      } else {
        await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(studentData),
        });
      }

      fetchStudents();
      clearInputs();
    } catch (err) {
      alert("Error saving data.");
      console.error(err);
    }
  });
}

// Delete Student 
async function deleteStudent(id) {
  if (confirm("Are you sure you want to delete this student?")) {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    fetchStudents();
  }
}

// Logout Function
function logout() {
 
  localStorage.removeItem("isLoggedIn");
  // Redirect to login and clear history stack
  window.location.replace("login.html");
}

// Helpers 
function prepareEdit(id, name, course, year) {
  document.getElementById("studentName").value = name;
  document.getElementById("courseSelect").value = course;
  document.getElementById("yearSelect").value = `Year ${year}`;

  editMode = true;
  currentEditId = id;
  addBtn.innerText = "Update Student";
  addBtn.classList.add("updating");

  const cancelBtn = document.getElementById("cancelBtn");
  if (cancelBtn) cancelBtn.style.display = "inline-block";
}

function resetForm() {
  editMode = false;
  currentEditId = null;
  addBtn.innerText = "Add Student";
  addBtn.classList.remove("updating");

  const cancelBtn = document.getElementById("cancelBtn");
  if (cancelBtn) cancelBtn.style.display = "none";
  clearInputs();
}

function clearInputs() {
  const nameInput = document.getElementById("studentName");
  if (nameInput) {
    nameInput.value = "";
    document.getElementById("courseSelect").selectedIndex = 0;
    document.getElementById("yearSelect").selectedIndex = 0;
  }
}

// Only fetch students if we are NOT on the login page
if (!isLoginPage) {
  fetchStudents();
}
