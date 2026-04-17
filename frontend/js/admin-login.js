const API_BASE = window.APP_CONFIG?.API_BASE_URL || "http://localhost:8080/api";

function salvarSessao(data){
  localStorage.setItem("admin_token", data.token || "token-demo");
  localStorage.setItem("admin_usuario", JSON.stringify(data.usuario || {}));
}

document.getElementById("login-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = document.getElementById("email").value.trim();
  const senha = document.getElementById("senha").value.trim();
  const errorEl = document.getElementById("login-error");
  errorEl.textContent = "";
  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha })
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || "Login inválido");
    }
    const data = await response.json();
    salvarSessao(data);
    window.location.href = "admin.html";
  } catch (error) {
    errorEl.textContent = "Email ou senha inválidos.";
  }
});
