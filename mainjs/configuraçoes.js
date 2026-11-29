const $ = (seletor) => document.querySelector(seletor);

function mostrarMensagem(texto, tipo = "success") {
  const toast = $("#toast");
  toast.textContent = texto;
  toast.className = "toast is-visible is-" + tipo;
  setTimeout(() => toast.classList.remove("is-visible"), 3000);
}

const sidebar = $("#sidebar");
const menuBtn = $("#menuBtn");
const sidebarOverlay = $("#sidebarOverlay");

function setMenuAberto(aberto) {
  sidebar.classList.toggle("is-open", aberto);
  document.body.classList.toggle("sidebar-open", aberto);
  menuBtn.setAttribute("aria-expanded", String(aberto));
  menuBtn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  sidebarOverlay.setAttribute("aria-hidden", String(!aberto));
}

menuBtn.onclick = () => setMenuAberto(!sidebar.classList.contains("is-open"));
sidebarOverlay.onclick = () => setMenuAberto(false);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuAberto(false);
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 768) setMenuAberto(false);
});

sidebar.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenuAberto(false));
});

$("#profileForm").onsubmit = (e) => {
  e.preventDefault();

  const nome = $("#nome").value.trim();
  const partes = nome.split(/\s+/);
  const iniciais = (partes[0][0] + (partes.length > 1 ? partes.at(-1)[0] : "")).toUpperCase();

  document.querySelectorAll("[data-user-name]").forEach((el) => (el.textContent = nome));
  document.querySelectorAll(".avatar").forEach((el) => (el.textContent = iniciais));

  mostrarMensagem("Alterações salvas.");
};

$("#passwordForm").onsubmit = (e) => {
  e.preventDefault();

  if ($("#novaSenha").value !== $("#confirmaSenha").value) {
    return mostrarMensagem("As senhas não coincidem.", "error");
  }

  e.target.reset();
  mostrarMensagem("Senha alterada.");
};


const logoutBtn = $("#logoutBtn");
if (logoutBtn) {
  logoutBtn.onclick = () => {
    if (confirm("Deseja sair da sua conta?")) {
      window.location.href = "../Projeto/index.html";
    }
  };
}