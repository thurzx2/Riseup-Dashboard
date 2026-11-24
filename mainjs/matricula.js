const MATRICULAS_KEY = 'educa-demo-matriculas-v1';

const ETAPAS = [
  'Dados do aluno',
  'Responsável e endereço',
  'Dados escolares',
  'Documentação',
  'Revisão e confirmação'
];

const DOCUMENTOS = [
  { id: 'certidao', nome: 'Certidão de nascimento do aluno' },
  { id: 'docAluno', nome: 'RG ou CPF do aluno' },
  { id: 'docResp', nome: 'RG ou CPF do responsável' },
  { id: 'residencia', nome: 'Comprovante de residência' },
  { id: 'vacina', nome: 'Cartão de vacinação' },
  { id: 'historico', nome: 'Histórico escolar / declaração de transferência' },
  { id: 'foto', nome: 'Foto 3x4 do aluno' }
];

let etapaAtual = 1;
const arquivos = {};

function pegar(id = '') {
  return document.getElementById(id);
}

function valor(campo = '') {
  return pegar('mat-' + campo).value.trim();
}

function esc(texto = '') {
  return String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function desenharDocumentos() {
  let html = '';
  for (let i = 0; i < DOCUMENTOS.length; i++) {
    const doc = DOCUMENTOS[i];
    html += `
      <div class="doc-item flex items-center justify-between gap-3 border border-slate-200 rounded-xl p-3">
        <div class="min-w-0">
          <p class="text-sm font-semibold text-slate-700">${doc.nome}</p>
          <p id="doc-status-${doc.id}" class="text-xs text-slate-400 truncate">PDF, JPG ou PNG · até 5 MB</p>
        </div>
        <label class="shrink-0 cursor-pointer text-xs font-bold text-[#4338CA] bg-indigo-50 hover:bg-indigo-100 rounded-lg px-3 py-2 transition-colors">
          <span id="doc-botao-${doc.id}">Anexar</span>
          <input id="doc-${doc.id}" data-doc="${doc.id}" type="file" accept=".pdf,.jpg,.jpeg,.png" class="sr-only">
        </label>
      </div>`;
  }
  pegar('listaDocumentos').innerHTML = html;
}

function montarRevisao() {
  const escolares = [
    ['Série/ano', valor('serie')],
    ['Turno', valor('turno')],
    ['Situação', valor('situacao')]
  ];
  if (valor('escolaOrigem') !== '') escolares.push(['Escola de origem', valor('escolaOrigem')]);
  if (valor('necessidades') !== '') escolares.push(['Observações', valor('necessidades')]);

  const docs = [];
  for (let i = 0; i < DOCUMENTOS.length; i++) {
    const doc = DOCUMENTOS[i];
    docs.push([doc.nome, arquivos[doc.id] ? '✓ ' + arquivos[doc.id].name : 'Não enviado']);
  }

  const blocos = [
    {
      etapa: 1,
      titulo: 'Aluno',
      itens: [
        ['Nome', valor('nome')],
        ['Nascimento', valor('nascimento').split('-').reverse().join('/')],
        ['Sexo', valor('sexo')],
        ['CPF', valor('cpf')],
        ['Naturalidade', valor('naturalidade')]
      ]
    },
    {
      etapa: 2,
      titulo: 'Responsável e endereço',
      itens: [
        ['Responsável', valor('responsavel') + ' (' + valor('parentesco') + ')'],
        ['CPF', valor('cpfResp')],
        ['Telefone', valor('telefone')],
        ['E-mail', valor('email')],
        ['Endereço', valor('endereco') + ', ' + valor('numero') + ' - ' + valor('bairro')],
        ['Cidade', valor('cidade') + '/' + valor('uf') + ' · CEP ' + valor('cep')]
      ]
    },
    { etapa: 3, titulo: 'Dados escolares', itens: escolares },
    { etapa: 4, titulo: 'Documentos', itens: docs }
  ];

  let html = '';
  for (let i = 0; i < blocos.length; i++) {
    const bloco = blocos[i];
    let linhas = '';
    for (let j = 0; j < bloco.itens.length; j++) {
      linhas += `
        <div class="flex gap-2">
          <dt class="w-32 shrink-0 text-slate-400">${esc(bloco.itens[j][0])}</dt>
          <dd class="text-slate-700 break-words min-w-0">${esc(bloco.itens[j][1])}</dd>
        </div>`;
    }
    html += `
      <div class="border border-slate-200 rounded-xl p-4">
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-sm font-bold text-slate-700">${bloco.titulo}</h3>
          <button type="button" data-editar="${bloco.etapa}" class="text-xs font-bold text-[#4338CA] hover:underline">Editar</button>
        </div>
        <dl class="text-xs space-y-1">${linhas}</dl>
      </div>`;
  }
  pegar('revisaoConteudo').innerHTML = html;
}

function irParaEtapa(numero = 1) {
  etapaAtual = numero;

  const secoes = document.querySelectorAll('#matriculaForm [data-step]');
  for (let i = 0; i < secoes.length; i++) {
    if (Number(secoes[i].dataset.step) === etapaAtual) {
      secoes[i].classList.remove('hidden');
    } else {
      secoes[i].classList.add('hidden');
    }
  }

  pegar('etapaTitulo').textContent = ETAPAS[etapaAtual - 1];
  pegar('etapaContagem').textContent = 'Etapa ' + etapaAtual + ' de ' + ETAPAS.length;
  pegar('etapaBarra').style.width = (etapaAtual / ETAPAS.length * 100) + '%';

  if (etapaAtual === ETAPAS.length) {
    pegar('matAvancar').textContent = 'Finalizar matrícula';
    montarRevisao();
  } else {
    pegar('matAvancar').textContent = 'Continuar';
  }

  pegar('matriculaCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function lerMatriculas() {
  try {
    return JSON.parse(localStorage.getItem(MATRICULAS_KEY)) || [];
  } catch (erro) {
    return [];
  }
}

function finalizarMatricula() {
  const documentos = {};
  for (const id in arquivos) {
    documentos[id] = { nome: arquivos[id].name, tamanho: arquivos[id].size };
  }

  const numero = new Date().getFullYear() + String(Math.floor(Math.random() * 1000000)).padStart(6, '0');

  const registro = {
    matricula: numero,
    aluno: {
      nome: valor('nome'),
      nascimento: valor('nascimento'),
      sexo: valor('sexo'),
      cpf: valor('cpf'),
      naturalidade: valor('naturalidade')
    },
    responsavel: {
      nome: valor('responsavel'),
      parentesco: valor('parentesco'),
      cpf: valor('cpfResp'),
      telefone: valor('telefone'),
      email: valor('email')
    },
    endereco: {
      cep: valor('cep'),
      logradouro: valor('endereco'),
      numero: valor('numero'),
      bairro: valor('bairro'),
      cidade: valor('cidade'),
      uf: valor('uf')
    },
    escolar: {
      serie: valor('serie'),
      turno: valor('turno'),
      situacao: valor('situacao'),
      escolaOrigem: valor('escolaOrigem'),
      observacoes: valor('necessidades')
    },
    documentos: documentos,
    criadaEm: new Date().toISOString()
  };

  try {
    const lista = lerMatriculas();
    lista.push(registro);
    localStorage.setItem(MATRICULAS_KEY, JSON.stringify(lista));
    sessionStorage.setItem('educa-aluno-atual', numero);
  } catch (erro) {}

  pegar('sucessoNome').textContent = registro.aluno.nome.split(' ')[0];
  pegar('sucessoNumero').textContent = numero;
  pegar('sucessoSerie').textContent = registro.escolar.serie;
  pegar('sucessoTurno').textContent = 'Turno: ' + registro.escolar.turno;
  pegar('sucessoDocs').textContent = Object.keys(arquivos).length + ' de ' + DOCUMENTOS.length + ' documentos anexados';

  pegar('matriculaForm').reset();
  for (const id in arquivos) {
    delete arquivos[id];
  }
  desenharDocumentos();
  pegar('mat-origemWrap').classList.add('hidden');
  irParaEtapa(1);

  pegar('matriculaCard').classList.add('hidden');
  pegar('sucessoCard').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const formulario = pegar('matriculaForm');

desenharDocumentos();
irParaEtapa(1);

formulario.addEventListener('submit', function (evento) {
  evento.preventDefault();
  if (etapaAtual < ETAPAS.length) {
    irParaEtapa(etapaAtual + 1);
  } else {
    finalizarMatricula();
  }
});

pegar('matVoltar').addEventListener('click', function () {
  if (etapaAtual === 1) {
    window.location.href = '../Projeto/index.html';
  } else {
    irParaEtapa(etapaAtual - 1);
  }
});

formulario.addEventListener('input', function (evento) {
  const campo = evento.target;
  const tipo = campo.dataset.mask;
  let n = campo.value.replace(/\D/g, '');

  if (tipo === 'cpf') {
    n = n.slice(0, 11);
    if (n.length > 9) n = n.slice(0, 3) + '.' + n.slice(3, 6) + '.' + n.slice(6, 9) + '-' + n.slice(9);
    else if (n.length > 6) n = n.slice(0, 3) + '.' + n.slice(3, 6) + '.' + n.slice(6);
    else if (n.length > 3) n = n.slice(0, 3) + '.' + n.slice(3);
  }

  if (tipo === 'tel') {
    n = n.slice(0, 11);
    if (n.length > 10) n = '(' + n.slice(0, 2) + ') ' + n.slice(2, 7) + '-' + n.slice(7);
    else if (n.length > 6) n = '(' + n.slice(0, 2) + ') ' + n.slice(2, 6) + '-' + n.slice(6);
    else if (n.length > 2) n = '(' + n.slice(0, 2) + ') ' + n.slice(2);
  }

  if (tipo === 'cep') {
    n = n.slice(0, 8);
    if (n.length > 5) n = n.slice(0, 5) + '-' + n.slice(5);
  }

  if (tipo) campo.value = n;
});

formulario.addEventListener('change', function (evento) {
  const campo = evento.target;

  if (campo.dataset.doc) {
    const id = campo.dataset.doc;
    const arquivo = campo.files[0];
    const status = pegar('doc-status-' + id);

    if (arquivo) {
      arquivos[id] = arquivo;
      status.className = 'text-xs truncate text-green-600 font-semibold';
      status.textContent = '✓ ' + arquivo.name;
      pegar('doc-botao-' + id).textContent = 'Trocar';
    } else {
      delete arquivos[id];
      status.className = 'text-xs truncate text-slate-400';
      status.textContent = 'PDF, JPG ou PNG · até 5 MB';
      pegar('doc-botao-' + id).textContent = 'Anexar';
    }
  }

  if (campo.id === 'mat-situacao') {
    if (campo.value === 'Transferência de outra escola') {
      pegar('mat-origemWrap').classList.remove('hidden');
    } else {
      pegar('mat-origemWrap').classList.add('hidden');
    }
  }
});

formulario.addEventListener('click', function (evento) {
  const botao = evento.target.closest('[data-editar]');
  if (botao) {
    irParaEtapa(Number(botao.dataset.editar));
  }
});