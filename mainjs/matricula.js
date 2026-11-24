// ---------- Matrícula escolar (5 etapas) ----------
// Protótipo sem back-end: guardamos os dados no localStorage e, dos arquivos,
// apenas nome e tamanho. O conteúdo dos documentos NÃO é salvo nem enviado.
const MATRICULAS_KEY = 'educa-demo-matriculas-v1';
const ETAPAS = [
  'Dados do aluno',
  'Responsável e endereço',
  'Dados escolares',
  'Documentação',
  'Revisão e confirmação'
];
const DOCUMENTOS = [
  { id: 'certidao',    nome: 'Certidão de nascimento do aluno',       obrigatorio: true },
  { id: 'docAluno',    nome: 'RG ou CPF do aluno',                    obrigatorio: true },
  { id: 'docResp',     nome: 'RG ou CPF do responsável',              obrigatorio: true },
  { id: 'residencia',  nome: 'Comprovante de residência',             obrigatorio: true },
  { id: 'vacina',      nome: 'Cartão de vacinação',                   obrigatorio: true },
  { id: 'historico',   nome: 'Histórico escolar / declaração de transferência', obrigatorio: false },
  { id: 'foto',        nome: 'Foto 3x4 do aluno',                     obrigatorio: false }
];
const TIPOS_PERMITIDOS = ['application/pdf', 'image/jpeg', 'image/png'];
const TAMANHO_MAX = 5 * 1024 * 1024; // 5 MB

const arquivos = {}; // id do documento -> File (somente em memória)
let etapaAtual = 1;

const $ = (id) => document.getElementById(id);
const campo = (id) => $('mat-' + id);
const valor = (id) => (campo(id) ? campo(id).value.trim() : '');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ----- máscaras -----
const MASCARAS = {
  cpf: (v) => {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return d.slice(0, 3) + '.' + d.slice(3);
    if (d.length <= 9) return d.slice(0, 3) + '.' + d.slice(3, 6) + '.' + d.slice(6);
    return d.slice(0, 3) + '.' + d.slice(3, 6) + '.' + d.slice(6, 9) + '-' + d.slice(9);
  },
  tel: (v) => {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  },
  cep: (v) => {
    const d = v.replace(/\D/g, '').slice(0, 8);
    return d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d;
  }
};

// ----- validações -----
function cpfValido(texto) {
  const c = texto.replace(/\D/g, '');
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  for (let t = 9; t < 11; t++) {
    let soma = 0;
    for (let i = 0; i < t; i++) soma += Number(c[i]) * (t + 1 - i);
    if (((soma * 10) % 11) % 10 !== Number(c[t])) return false;
  }
  return true;
}

function nascimentoValido(iso) {
  if (!iso) return false;
  const nasc = new Date(iso + 'T00:00:00');
  const hoje = new Date();
  if (isNaN(nasc) || nasc > hoje) return false;
  const idade = (hoje - nasc) / (365.25 * 24 * 3600 * 1000);
  return idade >= 3 && idade <= 30;
}

// cada validador devolve null (ok) ou { campo, msg }
const VALIDACOES = {
  1: () => {
    if (valor('nome').split(/\s+/).filter(Boolean).length < 2) return { campo: 'nome', msg: 'Informe o nome completo do aluno.' };
    if (!nascimentoValido(valor('nascimento'))) return { campo: 'nascimento', msg: 'Confira a data de nascimento.' };
    if (!valor('sexo')) return { campo: 'sexo', msg: 'Selecione o sexo.' };
    if (!cpfValido(valor('cpf'))) return { campo: 'cpf', msg: 'Informe um CPF válido para o aluno.' };
    if (valor('naturalidade').length < 2) return { campo: 'naturalidade', msg: 'Informe a naturalidade.' };
    return null;
  },
  2: () => {
    if (valor('responsavel').split(/\s+/).filter(Boolean).length < 2) return { campo: 'responsavel', msg: 'Informe o nome completo do responsável.' };
    if (!valor('parentesco')) return { campo: 'parentesco', msg: 'Selecione o parentesco.' };
    if (!cpfValido(valor('cpfResp'))) return { campo: 'cpfResp', msg: 'Informe um CPF válido para o responsável.' };
    if (valor('telefone').replace(/\D/g, '').length < 10) return { campo: 'telefone', msg: 'Informe um telefone válido com DDD.' };
    if (!/^\S+@\S+\.\S+$/.test(valor('email'))) return { campo: 'email', msg: 'Informe um e-mail válido.' };
    if (valor('cep').replace(/\D/g, '').length !== 8) return { campo: 'cep', msg: 'Informe um CEP com 8 dígitos.' };
    if (!valor('numero')) return { campo: 'numero', msg: 'Informe o número do endereço.' };
    if (valor('endereco').length < 3) return { campo: 'endereco', msg: 'Informe o endereço.' };
    if (valor('bairro').length < 2) return { campo: 'bairro', msg: 'Informe o bairro.' };
    if (valor('cidade').length < 2) return { campo: 'cidade', msg: 'Informe a cidade.' };
    if (!valor('uf')) return { campo: 'uf', msg: 'Selecione o estado.' };
    return null;
  },
  3: () => {
    if (!valor('serie')) return { campo: 'serie', msg: 'Selecione a série/ano pretendido.' };
    if (!valor('turno')) return { campo: 'turno', msg: 'Selecione o turno.' };
    if (!valor('situacao')) return { campo: 'situacao', msg: 'Informe a situação do aluno.' };
    if (valor('situacao') === 'Transferência de outra escola' && valor('escolaOrigem').length < 3)
      return { campo: 'escolaOrigem', msg: 'Informe a escola de origem.' };
    return null;
  },
  4: () => {
    const faltando = DOCUMENTOS.filter((d) => d.obrigatorio && !arquivos[d.id]);
    if (faltando.length) return { campo: 'doc-' + faltando[0].id, msg: 'Anexe o documento obrigatório: ' + faltando[0].nome + '.', raw: true };
    return null;
  },
  5: () => {
    if (!campo('aceite').checked) return { campo: 'aceite', msg: 'Marque a declaração para finalizar a matrícula.' };
    return null;
  }
};

// ----- erros -----
function limparErro() {
  const erro = $('matriculaErro');
  erro.classList.add('hidden');
  erro.textContent = '';
  document.querySelectorAll('#matriculaForm .\\!border-red-400').forEach((el) => el.classList.remove('!border-red-400'));
}

function mostrarErro(problema) {
  const erro = $('matriculaErro');
  erro.textContent = problema.msg;
  erro.classList.remove('hidden');
  const el = problema.raw ? $(problema.campo) : campo(problema.campo);
  if (el) {
    el.classList.add('!border-red-400');
    if (el.type !== 'file') el.focus();
    else el.closest('.doc-item')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
}

// ----- documentos -----
function formatarTamanho(bytes) {
  return bytes < 1024 * 1024 ? Math.max(1, Math.round(bytes / 1024)) + ' KB' : (bytes / 1024 / 1024).toFixed(1) + ' MB';
}

function desenharDocumentos() {
  $('listaDocumentos').innerHTML = DOCUMENTOS.map((d) => `
    <div class="doc-item flex items-center justify-between gap-3 border border-slate-200 rounded-xl p-3">
      <div class="min-w-0">
        <p class="text-sm font-semibold text-slate-700">${esc(d.nome)}${d.obrigatorio ? ' <span class="text-red-500">*</span>' : ' <span class="text-xs font-normal text-slate-400">(opcional)</span>'}</p>
        <p id="doc-status-${d.id}" class="text-xs text-slate-400 truncate">PDF, JPG ou PNG · até 5 MB</p>
      </div>
      <label class="shrink-0 cursor-pointer text-xs font-bold text-[#4338CA] bg-indigo-50 hover:bg-indigo-100 rounded-lg px-3 py-2 transition-colors">
        <span id="doc-botao-${d.id}">Anexar</span>
        <input id="doc-${d.id}" data-doc="${d.id}" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" class="sr-only">
      </label>
    </div>`).join('');
}

function atualizarStatusDocumento(id) {
  const arq = arquivos[id];
  const status = $('doc-status-' + id);
  status.className = 'text-xs truncate ' + (arq ? 'text-green-600 font-semibold' : 'text-slate-400');
  status.textContent = arq ? '✓ ' + arq.name + ' (' + formatarTamanho(arq.size) + ')' : 'PDF, JPG ou PNG · até 5 MB';
  $('doc-botao-' + id).textContent = arq ? 'Trocar' : 'Anexar';
}

function aoEscolherArquivo(input) {
  const id = input.dataset.doc;
  const arq = input.files[0];
  limparErro();
  if (!arq) return;
  if (!TIPOS_PERMITIDOS.includes(arq.type)) {
    input.value = '';
    return mostrarErro({ campo: input.id, msg: 'Formato não aceito. Use PDF, JPG ou PNG.', raw: true });
  }
  if (arq.size > TAMANHO_MAX) {
    input.value = '';
    return mostrarErro({ campo: input.id, msg: 'O arquivo passa de 5 MB. Envie uma versão menor.', raw: true });
  }
  arquivos[id] = arq;
  atualizarStatusDocumento(id);
}

// ----- revisão -----
function montarRevisao() {
  const blocos = [
    { etapa: 1, titulo: 'Aluno', itens: [
      ['Nome', valor('nome')],
      ['Nascimento', valor('nascimento').split('-').reverse().join('/')],
      ['Sexo', valor('sexo')], ['CPF', valor('cpf')], ['Naturalidade', valor('naturalidade')] ] },
    { etapa: 2, titulo: 'Responsável e endereço', itens: [
      ['Responsável', valor('responsavel') + ' (' + valor('parentesco') + ')'],
      ['CPF', valor('cpfResp')], ['Telefone', valor('telefone')], ['E-mail', valor('email')],
      ['Endereço', valor('endereco') + ', ' + valor('numero') + ' - ' + valor('bairro')],
      ['Cidade', valor('cidade') + '/' + valor('uf') + ' · CEP ' + valor('cep')] ] },
    { etapa: 3, titulo: 'Dados escolares', itens: [
      ['Série/ano', valor('serie')], ['Turno', valor('turno')], ['Situação', valor('situacao')],
      ...(valor('escolaOrigem') ? [['Escola de origem', valor('escolaOrigem')]] : []),
      ...(valor('necessidades') ? [['Observações', valor('necessidades')]] : []) ] },
    { etapa: 4, titulo: 'Documentos', itens: DOCUMENTOS.map((d) =>
      [d.nome, arquivos[d.id] ? '✓ ' + arquivos[d.id].name : (d.obrigatorio ? 'Pendente' : 'Não enviado')]) }
  ];
  $('revisaoConteudo').innerHTML = blocos.map((b) => `
    <div class="border border-slate-200 rounded-xl p-4">
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-sm font-bold text-slate-700">${esc(b.titulo)}</h3>
        <button type="button" data-editar="${b.etapa}" class="text-xs font-bold text-[#4338CA] hover:underline">Editar</button>
      </div>
      <dl class="text-xs space-y-1">
        ${b.itens.map(([k, v]) => `<div class="flex gap-2"><dt class="w-32 shrink-0 text-slate-400">${esc(k)}</dt><dd class="text-slate-700 break-words min-w-0">${esc(v)}</dd></div>`).join('')}
      </dl>
    </div>`).join('');
}

// ----- navegação entre etapas -----
function irParaEtapa(n) {
  etapaAtual = Math.min(Math.max(n, 1), ETAPAS.length);
  document.querySelectorAll('#matriculaForm [data-step]').forEach((sec) =>
    sec.classList.toggle('hidden', Number(sec.dataset.step) !== etapaAtual));
  $('etapaTitulo').textContent = ETAPAS[etapaAtual - 1];
  $('etapaContagem').textContent = 'Etapa ' + etapaAtual + ' de ' + ETAPAS.length;
  $('etapaBarra').style.width = (etapaAtual / ETAPAS.length * 100) + '%';
  $('matAvancar').textContent = etapaAtual === ETAPAS.length ? 'Finalizar matrícula' : 'Continuar';
  if (etapaAtual === ETAPAS.length) montarRevisao();
  limparErro();
  $('matriculaCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ----- número e gravação -----
function lerMatriculas() {
  try {
    const salvas = JSON.parse(localStorage.getItem(MATRICULAS_KEY) || '[]');
    return Array.isArray(salvas) ? salvas : [];
  } catch { return []; }
}

function gerarNumeroMatricula() {
  const usadas = lerMatriculas().map((m) => m.matricula);
  const ano = String(new Date().getFullYear());
  let numero;
  do {
    numero = ano + String(Math.floor(Math.random() * 1e6)).padStart(6, '0');
  } while (usadas.includes(numero));
  return numero;
}

function finalizarMatricula() {
  const registro = {
    matricula: gerarNumeroMatricula(),
    aluno: { nome: valor('nome'), nascimento: valor('nascimento'), sexo: valor('sexo'), cpf: valor('cpf'), naturalidade: valor('naturalidade') },
    responsavel: { nome: valor('responsavel'), parentesco: valor('parentesco'), cpf: valor('cpfResp'), telefone: valor('telefone'), email: valor('email') },
    endereco: { cep: valor('cep'), logradouro: valor('endereco'), numero: valor('numero'), bairro: valor('bairro'), cidade: valor('cidade'), uf: valor('uf') },
    escolar: { serie: valor('serie'), turno: valor('turno'), situacao: valor('situacao'), escolaOrigem: valor('escolaOrigem'), observacoes: valor('necessidades') },
    documentos: Object.fromEntries(Object.entries(arquivos).map(([id, f]) => [id, { nome: f.name, tamanho: f.size }])),
    criadaEm: new Date().toISOString()
  };

  try {
    localStorage.setItem(MATRICULAS_KEY, JSON.stringify([...lerMatriculas(), registro]));
    sessionStorage.setItem('educa-aluno-atual', registro.matricula);
  } catch { /* armazenamento indisponível: o fluxo segue normalmente */ }

  const enviados = Object.keys(arquivos).length;
  $('sucessoNome').textContent = registro.aluno.nome.split(' ')[0];
  $('sucessoNumero').textContent = registro.matricula;
  $('sucessoSerie').textContent = registro.escolar.serie;
  $('sucessoTurno').textContent = 'Turno: ' + registro.escolar.turno;
  $('sucessoDocs').textContent = enviados + ' de ' + DOCUMENTOS.length + ' documentos anexados';

  $('matriculaForm').reset();
  Object.keys(arquivos).forEach((id) => delete arquivos[id]);
  desenharDocumentos();
  $('mat-origemWrap').classList.add('hidden');
  irParaEtapa(1);
  $('matriculaCard').classList.add('hidden');
  $('sucessoCard').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ----- ligação com a página -----
const matriculaForm = $('matriculaForm');
if (matriculaForm) {
  desenharDocumentos();
  irParaEtapa(1);

  matriculaForm.addEventListener('submit', (e) => {
    e.preventDefault();
    limparErro();
    const problema = VALIDACOES[etapaAtual]();
    if (problema) return mostrarErro(problema);
    if (etapaAtual < ETAPAS.length) irParaEtapa(etapaAtual + 1);
    else finalizarMatricula();
  });

  $('matVoltar').addEventListener('click', () => {
    if (etapaAtual === 1) window.location.href = '../Projeto/index.html';
    else irParaEtapa(etapaAtual - 1);
  });

  matriculaForm.addEventListener('input', (e) => {
    const el = e.target;
    el.classList.remove('!border-red-400');
    if (el.dataset.mask) el.value = MASCARAS[el.dataset.mask](el.value);
  });

  matriculaForm.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.doc) aoEscolherArquivo(el);
    if (el.id === 'mat-situacao')
      $('mat-origemWrap').classList.toggle('hidden', el.value !== 'Transferência de outra escola');
  });

  matriculaForm.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-editar]');
    if (btn) irParaEtapa(Number(btn.dataset.editar));
  });
}
