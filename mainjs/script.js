// ---------- Troca de telas do login ----------
const SCREENS = {
  login: 'loginCard',
  reset: 'resetCard',
  matricula: 'matriculaCard',
  sucesso: 'sucessoCard'
};

function showScreen(screen) {
  const target = SCREENS[screen] ? screen : 'login';
  Object.entries(SCREENS).forEach(([name, id]) => {
    const card = document.getElementById(id);
    if (card) card.classList.toggle('hidden', name !== target);
  });
}

// ---------- Matrícula ----------
// Protótipo: sem back-end, as matrículas ficam no localStorage do navegador.
const MATRICULAS_KEY = 'educa-demo-matriculas-v1';

function lerMatriculas() {
  try {
    const salvas = JSON.parse(localStorage.getItem(MATRICULAS_KEY) || '[]');
    return Array.isArray(salvas) ? salvas : [];
  } catch {
    return []; // a tela continua funcionando mesmo sem armazenamento
  }
}

function salvarMatricula(registro) {
  const todas = lerMatriculas();
  todas.push(registro);
  try {
    localStorage.setItem(MATRICULAS_KEY, JSON.stringify(todas));
  } catch { /* armazenamento indisponível: segue só na sessão */ }
}

// Ex.: 2026 + 6 dígitos aleatórios = 2026483920
function gerarNumeroMatricula() {
  const usadas = lerMatriculas().map(m => m.matricula);
  const ano = new Date().getFullYear();
  let numero;
  do {
    numero = String(ano) + String(Math.floor(Math.random() * 1e6)).padStart(6, '0');
  } while (usadas.includes(numero));
  return numero;
}

function validarMatricula(d) {
  if (d.nome.trim().split(/\s+/).length < 2) return 'Informe o nome completo.';
  if (!d.nascimento) return 'Informe a data de nascimento.';
  if (new Date(d.nascimento) > new Date()) return 'A data de nascimento não pode estar no futuro.';
  if (d.telefone.replace(/\D/g, '').length < 10) return 'Informe um telefone válido com DDD.';
  if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) return 'Informe um e-mail válido.';
  if (d.responsavel.trim().length < 3) return 'Informe o nome do responsável.';
  if (!d.serie) return 'Selecione a série/ano.';
  if (!d.turno) return 'Selecione o turno.';
  return '';
}

const matriculaForm = document.getElementById('matriculaForm');
if (matriculaForm) {
  matriculaForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const erroEl = document.getElementById('matriculaErro');
    const dados = Object.fromEntries(new FormData(matriculaForm).entries());

    const erro = validarMatricula(dados);
    erroEl.textContent = erro;
    erroEl.classList.toggle('hidden', !erro);
    if (erro) return;

    const registro = {
      matricula: gerarNumeroMatricula(),
      nome: dados.nome.trim(),
      nascimento: dados.nascimento,
      telefone: dados.telefone.trim(),
      email: dados.email.trim(),
      responsavel: dados.responsavel.trim(),
      serie: dados.serie,
      turno: dados.turno,
      criadaEm: new Date().toISOString()
    };
    salvarMatricula(registro);

    document.getElementById('sucessoNome').textContent = registro.nome.split(' ')[0];
    document.getElementById('sucessoNumero').textContent = registro.matricula;
    document.getElementById('sucessoSerie').textContent = registro.serie;
    document.getElementById('sucessoTurno').textContent = 'Turno: ' + registro.turno;

    matriculaForm.reset();
    showScreen('sucesso');
  });
}
