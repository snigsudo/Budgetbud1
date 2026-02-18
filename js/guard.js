function requireAuth() {
  const user = JSON.parse(localStorage.getItem("currentUser"));
  if (!user) {
    window.location.replace("index.html");
  }
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.replace("index.html");
}
