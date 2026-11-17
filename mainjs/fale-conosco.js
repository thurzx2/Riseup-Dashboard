// ---------- Fale Conosco ----------
// Protótipo: sem back-end, as mensagens ficam no localStorage do navegador.
const FC_KEY = 'educa-demo-fale-conosco-v1';

const fcForm = document.getElementById('fc-form');
const fcMensagem = document.getElementById('fc-mensagem');
const fcContador = document.getElementById('fc-contador');
const fcErro = document.getElementById('fc-erro');
const fcSucesso = document.getElementById('fc-sucesso');
const fcLista = document.getElementById('fc-lista');
const fcVazio = document.getElementById('fc-vazio');
const fcLimpar = document.getElementById('fc-limpar');

function fcLer() {
  try {
    const salvas = JSON.parse(localStorage.getItem(FC_KEY) || '[]');
    return Array.isArray(salvas) ? salvas : [];
  } catch {
    return []; // a página continua funcionando mesmo sem armazenamento
  }
}

function fcSalvar(lista) {
  try {
    localStorage.setItem(FC_KEY, JSON.stringify(lista));
  } catch { /* armazenamento indisponível: segue só na sessão */ }
}

// Ex.: FC-2026-48392
function fcProtocolo(existentes) {
  const ano = new Date().getFullYear();
  let protocolo;
  do {
    protocolo = `FC-${ano}-${String(Math.floor(Math.random() * 1e5)).padStart(5, '0')}`;
  } while (existentes.some(m => m.protocolo === protocolo));
  return protocolo;
}

function fcValidar(d) {
  if (!d.setor) return 'Selecione o setor.';
  if (d.assunto.trim().length < 3) return 'Informe o assunto (mínimo de 3 caracteres).';
  if (d.mensagem.trim().length < 20) return 'Escreva uma mensagem com pelo menos 20 caracteres.';
  return '';
}

function fcMostrar(el, texto) {
  el.textContent = texto;
  el.hidden = !texto;
}

function fcRenderizar() {
  const lista = fcLer();
  fcLista.replaceChildren();

  lista.slice().reverse().forEach(m => {
    const li = document.createElement('li');
    li.className = 'fc-item';

    const corpo = document.createElement('div');
    const titulo = document.createElement('h3');
    titulo.textContent = m.assunto;
    const meta = document.createElement('p');
    const data = new Date(m.enviadaEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
    meta.textContent = `${m.protocolo} · ${m.setor} · ${data}`;
    const texto = document.createElement('p');
    texto.className = 'fc-msg';
    texto.textContent = m.mensagem;
    corpo.append(titulo, meta, texto);

    const status = document.createElement('span');
    status.className = 'fc-badge';
    status.textContent = 'Enviada';

    li.append(corpo, status);
    fcLista.appendChild(li);
  });

  fcVazio.hidden = lista.length > 0;
  fcLimpar.hidden = lista.length === 0;
}

if (fcForm) {
  fcMensagem.addEventListener('input', () => {
    fcContador.textContent = `${fcMensagem.value.length} / ${fcMensagem.maxLength}`;
  });

  fcForm.addEventListener('submit', (event) => {
    event.preventDefault();
    fcMostrar(fcSucesso, '');

    const dados = Object.fromEntries(new FormData(fcForm).entries());
    const erro = fcValidar(dados);
    fcMostrar(fcErro, erro);
    if (erro) return;

    const lista = fcLer();
    const registro = {
      protocolo: fcProtocolo(lista),
      setor: dados.setor,
      assunto: dados.assunto.trim(),
      mensagem: dados.mensagem.trim(),
      copiaEmail: dados.copiaEmail === 'on',
      enviadaEm: new Date().toISOString()
    };
    lista.push(registro);
    fcSalvar(lista);

    fcForm.reset();
    fcContador.textContent = `0 / ${fcMensagem.maxLength}`;
    fcMostrar(fcSucesso, `Mensagem enviada! Seu protocolo é ${registro.protocolo}.`);
    fcRenderizar();
  });

  fcLimpar.addEventListener('click', () => {
    if (!confirm('Apagar todo o histórico de mensagens deste navegador?')) return;
    fcSalvar([]);
    fcRenderizar();
  });

  fcRenderizar();
}
