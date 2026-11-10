'use strict';

/* ==========================================================================
   1. DADOS E CONFIGURAÇÕES - ATIVIDADES
   ========================================================================== */

// Dados de exemplo do protótipo (futuramente poderão vir de uma API).
const ACTIVITIES = [
  {
    id: 'geografia',
    title: 'Trabalho de Geografia',
    subject: 'Geografia',
    teacher: 'Carlos Mendes',
    type: 'Trabalho',
    points: 100,
    date: '11/09/2026',
    urgent: true,
    description:
      'Relatório sobre mudanças climáticas – mínimo de 2 páginas, com fontes e conclusão.',
    criteria: [
      'Argumentação e conteúdo — 40 pts',
      'Fontes e referências — 25 pts',
      'Organização — 20 pts',
      'Ortografia — 15 pts',
    ],
    weight: '20% da média',
  },
  {
    id: 'quimica',
    title: 'Lista de Exercícios – Química',
    subject: 'Química',
    teacher: 'Helena Costa',
    type: 'Lista',
    points: 60,
    date: '13/09/2026',
  },
  {
    id: 'redacao',
    title: 'Redação – ENEM Tema Livre',
    subject: 'Português',
    teacher: 'Ana Carvalho',
    type: 'Redação',
    points: 100,
    grade: 86,
    done: true,
  },
  {
    id: 'biologia',
    title: 'Projeto de Biologia',
    subject: 'Biologia',
    teacher: 'Rafael Lima',
    type: 'Projeto',
    points: 120,
    date: '19/09/2026',
  },
  {
    id: 'fisica',
    title: 'Exercícios de Física',
    subject: 'Física',
    teacher: 'Marina Ribeiro',
    type: 'Exercícios',
    points: 50,
    date: '22/09/2026',
  },
];

const STORAGE_KEY = 'educa-demo-concluidas-v1';

/* ==========================================================================
   2. ESTADO E PERSISTÊNCIA - ATIVIDADES
   ========================================================================== */

let completedActivityIds = [];
let currentFilter = 'todas';

function loadCompletedActivities() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || '[]';
    const saved = JSON.parse(raw);

    if (Array.isArray(saved)) {
      return saved.filter((id) =>
        ACTIVITIES.some((a) => a.id === id && !a.done)
      );
    }
  } catch {
    /* Continua normalmente caso o localStorage esteja bloqueado ou indisponível */
  }
  return [];
}

function saveCompletedActivities(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}

function isActivityDone(activity) {
  return activity.done || completedActivityIds.includes(activity.id);
}

/* ==========================================================================
   3. GERAÇÃO DE TEMPLATES HTML - ATIVIDADES
   ========================================================================== */

function getCriteriaHtml(criteria) {
  const list = criteria || ['Critérios não informados'];
  return list
    .map((item) => `<li>${criteria ? '✓ ' : ''}${item}</li>`)
    .join('');
}

function getDescriptionText(activity) {
  if (activity.description) {
    return activity.description;
  }
  if (activity.done) {
    return 'Atividade corrigida. Nota demonstrativa: 86 de 100 pontos.';
  }
  return 'As instruções detalhadas desta atividade ainda não foram disponibilizadas no protótipo.';
}

function getSubmissionHtml(activity) {
  if (activity.done) {
    return '<p>Correção concluída.</p>';
  }

  return `
    <form data-submit="${activity.id}">
      <label class="file-label" for="arquivo-${activity.id}">
        Arquivo da atividade (simulação)
      </label>
      <input id="arquivo-${activity.id}" type="file" required>
      <button class="primary" type="submit">
        Simular envio de atividade
      </button>
      <p role="status" class="upload-status"></p>
    </form>
  `;
}

function getCompleteButtonHtml(activity, isDone) {
  if (activity.done) return '';

  const label = isDone ? 'Marcar como pendente' : 'Marcar como concluída';
  return `
    <button type="button" class="text-button" data-complete="${activity.id}">
      ${label}
    </button>
  `;
}

function createActivityCardHtml(activity, openIds, isInitialRender) {
  const isDone = isActivityDone(activity);
  const isUrgent = activity.urgent && !isDone;
  const isOpen = openIds.includes(activity.id) || (isInitialRender && activity.urgent);

  const doneIcon = isDone ? '✓' : '▤';
  const doneClass = isDone ? 'green' : '';
  const badgeHtml = isUrgent ? '<span class="badge">Urgente</span>' : '';

  const scoreValue = activity.done
    ? `${activity.grade}/${activity.points}`
    : `${activity.points} pts`;

  const scoreLabel = activity.done
    ? 'Corrigida'
    : isDone
      ? 'Concluída neste navegador'
      : `Entrega ${activity.date}`;

  const criteriaItems = getCriteriaHtml(activity.criteria);
  const descriptionText = getDescriptionText(activity);
  const submissionHtml = getSubmissionHtml(activity);
  const completeButtonHtml = getCompleteButtonHtml(activity, isDone);

  return `
    <details class="task ${isUrgent ? 'urgent' : ''}" data-id="${activity.id}" ${isOpen ? 'open' : ''}>
      <summary>
        <span class="symbol ${doneClass}" aria-hidden="true">${doneIcon}</span>
        <span class="task-name">
          <strong>${activity.title}</strong>
          ${badgeHtml}
          <small>${activity.subject} · Prof. ${activity.teacher} · ${activity.type}</small>
        </span>
        <span class="score ${activity.done ? 'corrected' : ''}">
          <strong>${scoreValue}</strong>
          <small>${scoreLabel}</small>
        </span>
      </summary>

      <div class="task-body">
        <p>${descriptionText}</p>

        <div class="task-grid">
          <div>
            <p class="criteria-heading">Critérios de avaliação</p>
            <ul class="criteria">
              ${criteriaItems}
            </ul>
          </div>

          <div class="submission">
            <div class="value-row">
              <span>Valor</span>
              <strong>${activity.points} pontos</strong>
            </div>
            <div class="value-row">
              <span>Peso</span>
              <strong>${activity.weight || 'Não informado'}</strong>
            </div>
            ${submissionHtml}
          </div>
        </div>

        ${completeButtonHtml}
      </div>
    </details>
  `;
}

/* ==========================================================================
   4. RENDERIZAÇÃO E EVENTOS - ATIVIDADES
   ========================================================================== */

function updateActivityCounters() {
  const completedCount = ACTIVITIES.filter(isActivityDone).length;
  const pendingCount = ACTIVITIES.length - completedCount;

  const pendentesEl = document.querySelector('#pendentes');
  const concluidasEl = document.querySelector('#concluidas');

  if (pendentesEl) pendentesEl.textContent = pendingCount;
  if (concluidasEl) concluidasEl.textContent = completedCount;
}

function renderActivities() {
  const list = document.querySelector('#activity-list');
  if (!list) return;

  const openDetails = list.querySelectorAll('details[open]');
  const openIds = [...openDetails].map((d) => d.dataset.id);
  const isInitialRender = !list.dataset.ready;

  const filtered = ACTIVITIES.filter((a) => {
    if (currentFilter === 'todas') return true;
    if (currentFilter === 'concluidas') return isActivityDone(a);
    return !isActivityDone(a);
  });

  if (filtered.length === 0) {
    list.innerHTML = '<p>Nenhuma atividade neste filtro.</p>';
  } else {
    list.innerHTML = filtered
      .map((a) => createActivityCardHtml(a, openIds, isInitialRender))
      .join('');
  }

  list.dataset.ready = 'true';
  updateActivityCounters();
}

function handleFilterClick(button) {
  currentFilter = button.dataset.filter;

  document.querySelectorAll('[data-filter]').forEach((b) => {
    const isPressed = String(b === button);
    b.setAttribute('aria-pressed', isPressed);
  });

  renderActivities();

  const total = document.querySelectorAll('#activity-list details').length;
  const feedbackEl = document.querySelector('#feedback');
  if (feedbackEl) {
    feedbackEl.textContent = `${total} atividades exibidas.`;
  }
}

function handleToggleComplete(button) {
  const id = button.dataset.complete;
  if (!id) return;

  completedActivityIds = completedActivityIds.includes(id)
    ? completedActivityIds.filter((x) => x !== id)
    : [...completedActivityIds, id];

  const persisted = saveCompletedActivities(completedActivityIds);

  renderActivities();

  const focusTarget =
    document.querySelector(`[data-complete="${id}"]`) ||
    document.querySelector('[data-filter][aria-pressed="true"]');

  if (focusTarget) {
    focusTarget.focus();
  }

  const feedbackEl = document.querySelector('#feedback');
  if (feedbackEl) {
    feedbackEl.textContent = persisted
      ? 'Marcação atualizada neste navegador. Isso não envia arquivos nem altera notas.'
      : 'Marcação atualizada apenas nesta sessão; armazenamento indisponível.';
  }
}

function handleFileUpload(form) {
  const fileInput = form.querySelector('input[type="file"]');
  const file = fileInput?.files?.[0];
  if (!file) return;

  const statusEl = form.querySelector('.upload-status');
  if (statusEl) {
    statusEl.textContent =
      `Arquivo selecionado: ${file.name}. ` +
      'Simulação concluída; nenhum arquivo foi enviado à escola.';
  }
}

function initActivities() {
  const list = document.querySelector('#activity-list');
  if (!list) return;

  completedActivityIds = loadCompletedActivities();

  // Botões de filtro
  document.querySelectorAll('[data-filter]').forEach((button) => {
    button.addEventListener('click', () => handleFilterClick(button));
  });

  // Clique em "Marcar como concluída / pendente" (delegação de evento)
  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-complete]');
    if (button) {
      handleToggleComplete(button);
    }
  });

  // Simulação de envio de arquivo (delegação de evento)
  list.addEventListener('submit', (event) => {
    event.preventDefault();
    handleFileUpload(event.target);
  });

  renderActivities();
}

/* ==========================================================================
   5. DADOS E CONFIGURAÇÕES - HORÁRIOS & CALENDÁRIO
   ========================================================================== */

const SUBJECTS = {
  mat: ['Matemática', 'Sala 12', 'Prof. Andrade'],
  fis: ['Física',     'Lab 02',  'Profa. Ribeiro'],
  por: ['Português',  'Sala 08', 'Profa. Carvalho'],
  his: ['História',   'Sala 15', 'Prof. Mendes'],
  ing: ['Inglês',     'Sala 04', 'Profa. Lima'],
  qui: ['Química',    'Lab 01',  'Profa. Costa'],
  bio: ['Biologia',   'Sala 10', 'Prof. Lima'],
  geo: ['Geografia',  'Sala 06', 'Prof. Mendes'],
};

const WEEK_SCHEDULE = [
  ['por', 'mat', 'geo', 'qui', 'bio'], // Segunda-feira
  ['mat', 'fis', 'por', 'his', 'ing'], // Terça-feira
  ['bio', 'qui', 'mat', 'geo', 'por'], // Quarta-feira
  ['his', 'por', 'fis', 'ing', 'mat'], // Quinta-feira
  ['geo', 'bio', 'qui', 'por', 'ing'], // Sexta-feira
];

const DAYS = [
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
];

const LESSON_TIMES = [
  ['07:30', '08:20'],
  ['08:20', '09:10'],
  ['09:30', '10:20'],
  ['10:20', '11:10'],
  ['11:10', '12:00'],
];

const DOT_COLORS = [
  '#5040e9',
  '#00a6c7',
  '#8961fa',
  '#eb9300',
  '#00a87b',
];

/* ==========================================================================
   6. RENDERIZAÇÃO E EVENTOS - HORÁRIOS & CALENDÁRIO
   ========================================================================== */

function createBreakItemHtml() {
  return `
    <li class="lesson break">
      <time>09:10</time>
      <div class="lesson-content">
        <div class="lesson-box">
          Intervalo — 09:10 às 09:30
        </div>
      </div>
    </li>
  `;
}

function createLessonItemHtml(subjectKey, lessonIndex, isCurrent, isCompleted) {
  const [name, room, teacher] = SUBJECTS[subjectKey] || ['Disciplina', 'Sala', 'Professor'];
  const [startTime, endTime] = LESSON_TIMES[lessonIndex] || ['--', '--'];
  const dotColor = DOT_COLORS[lessonIndex] || '#5040e9';

  let statusTag = '';
  if (isCurrent) {
    statusTag = '<span class="status-tag">● AGORA (exemplo)</span>';
  } else if (isCompleted) {
    statusTag = '<span class="status-tag">Concluída</span>';
  }

  const currentClass = isCurrent ? 'current' : '';
  const timeRange = `${startTime} – ${endTime}`;

  return `
    <li class="lesson ${currentClass}" style="--dot: ${dotColor}">
      <time>${startTime}</time>
      <div class="lesson-content">
        <div class="lesson-box">
          <h3>${name}${statusTag}</h3>
          <p>
            ${timeRange}
            &nbsp; · &nbsp;
            ${room}
            &nbsp; · &nbsp;
            ${teacher}
          </p>
        </div>
      </div>
    </li>
  `;
}

function renderSchedule(dayIndex) {
  const scheduleEl = document.querySelector('#schedule');
  if (!scheduleEl) return;

  const labelEl = document.querySelector('#schedule-label');
  if (labelEl) {
    labelEl.textContent = `${DAYS[dayIndex]} · 5 aulas · 07:30–12:00`;
  }

  const lessons = WEEK_SCHEDULE[dayIndex] || [];
  const scheduleItemsHtml = lessons
    .map((subjectKey, i) => {
      const isCurrent = dayIndex === 1 && i === 1;
      const isCompleted = dayIndex === 1 && i === 0;

      const breakItemHtml = (i === 2) ? createBreakItemHtml() : '';
      const lessonItemHtml = createLessonItemHtml(subjectKey, i, isCurrent, isCompleted);

      return breakItemHtml + lessonItemHtml;
    })
    .join('');

  scheduleEl.innerHTML = scheduleItemsHtml;
}

function initSchedule() {
  const scheduleEl = document.querySelector('#schedule');
  if (!scheduleEl) return;

  const dayButtons = document.querySelectorAll('[data-day]');
  dayButtons.forEach((button) => {
    button.addEventListener('click', () => {
      dayButtons.forEach((b) => {
        const isPressed = String(b === button);
        b.setAttribute('aria-pressed', isPressed);
      });

      renderSchedule(Number(button.dataset.day));
    });
  });

  // Terça-feira como padrão demonstrativo
  renderSchedule(1);
}

/* ==========================================================================
   7. INICIALIZAÇÃO DA PÁGINA
   ========================================================================== */

initActivities();
initSchedule();
