// ===============================
// AUTH STATE
// ===============================
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

// ===============================
// LOGIN
// ===============================
function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  const users = JSON.parse(localStorage.getItem("users")) || [];

  const user = users.find(
    u => u.email === email && u.password === password
  );

  if (!user) {
    alert("Invalid email or password");
    return;
  }

  localStorage.setItem("currentUser", JSON.stringify(user));
  window.location.href = "dashboard.html";
}

// ===============================
// REGISTER
// ===============================
function register() {
  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const confirm = document.getElementById("confirmPassword").value.trim();

  if (!username || !email || !password || !confirm) {
    alert("All fields required");
    return;
  }

  if (password !== confirm) {
    alert("Passwords do not match");
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || [];

  if (users.some(u => u.email === email)) {
    alert("User already exists");
    return;
  }

  users.push({ username, email, password });
  localStorage.setItem("users", JSON.stringify(users));

  alert("Account created. Please login.");
  window.location.href = "index.html";
}


// ===============================
// DASHBOARD NAVIGATION
// ===============================
function goPersonal() {
  window.location.href = "personal.html";
}

function goProfessional() {
  window.location.href = "professional.html";
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

document.addEventListener("DOMContentLoaded", () => {
  const user = getCurrentUser();  
  const welcome = document.getElementById("welcomeText");

  if (!user && window.location.pathname.includes("dashboard")) {
    window.location.href = "index.html";
  }

  if (user && welcome) {
    welcome.innerText = `Welcome back, ${user.username}!`;
  }
});


