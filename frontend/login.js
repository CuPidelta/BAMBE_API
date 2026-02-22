const loginBtn = document.getElementById("loginBtn");
const passwordInput = document.getElementById("password");

async function handleLogin() {
  const username = document.getElementById("username").value;
  const password = passwordInput.value;
  const errorMsg = document.getElementById("errorMsg");

  if (!username || !password) {
    alert("Please enter both username and password");
    return;
  }

  try {
    const response = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (response.ok) {
      localStorage.setItem("isLoggedIn", "true");

      window.location.replace("index.html");
    } else {
      errorMsg.style.display = "block";
    }
  } catch (err) {
    console.error("Fetch error:", err);
    alert("Cannot connect to server. Is your backend running?");
  }
}

// Event Listeners
loginBtn.addEventListener("click", handleLogin);

passwordInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    handleLogin();
  }
});
