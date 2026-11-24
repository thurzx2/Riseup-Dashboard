const $ = (seletor) => document.querySelector(seletor);

function mostrarMensagem(texto, tipo = "success") {
  const toast = $("#toast");
  toast.textContent = texto;
  toast.className = "toast is-visible is-" + tipo;
  setTimeout(() => toast.classList.remove("is-visible"), 3000);
}

$("#menuBtn").onclick = () => $("#sidebar").classList.toggle("is-open");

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


$("#logoutBtn").onclick = () => {
  if (confirm("Deseja sair da sua conta?")) {
    window.location.href = "login.html"; 
  }
};