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

/* ==========================================================================
   8. FALTAS — módulo independente das telas anteriores
   ========================================================================== */
(function initAttendance() {
    const root = document.querySelector('.attendance-page');
    if (!root) return;

    // Valores ilustrativos reproduzidos do 2º bimestre do protótipo.
    const subjects = [
        { name: 'Matemática', percent: 96, absences: 1, limit: 7, color: '#5142ed' },
        { name: 'Português', percent: 100, absences: 0, limit: 7, color: '#06b6d4' },
        { name: 'Física', percent: 88, absences: 3, limit: 6, color: '#10b981' },
        { name: 'História', percent: 92, absences: 2, limit: 6, color: '#f59e0b' },
        { name: 'Química', percent: 84, absences: 4, limit: 6, color: '#ef4444' },
        { name: 'Inglês', percent: 96, absences: 1, limit: 6, color: '#8b5cf6' },
        { name: 'Biologia', percent: 90, absences: 2, limit: 5, color: '#f97316' },
        { name: 'Geografia', percent: 95, absences: 1, limit: 5, color: '#0ea5e9' }
    ];
    const records = [
        { id: 'qui-0809', subject: 'Química', lesson: '2ª aula', date: '08/09/2026', iso: '2026-09-08' },
        { id: 'fis-0409', subject: 'Física', lesson: '1ª aula', date: '04/09/2026', iso: '2026-09-04', pending: true },
        { id: 'his-2808', subject: 'História', lesson: '4ª aula', date: '28/08/2026', iso: '2026-08-28' }
    ];
    // Bimestres novos: exemplos fictícios com 25 aulas por disciplina.
    // O segundo bimestre mantém integralmente os valores do protótipo validado.
    function createDemoSubjects(absences) {
        return subjects.map((subject, index) => ({
            name: subject.name,
            color: subject.color,
            absences: absences[index],
            percent: Math.round((25 - absences[index]) / 25 * 100),
            limit: 6
        }));
    }

    const terms = {
        1: {
            subjects: createDemoSubjects([0, 1, 2, 1, 0, 1, 1, 0]),
            records: [
                { id: 'b1-fis-2404', subject: 'Física', lesson: '1ª aula', date: '24/04/2026', iso: '2026-04-24' },
                { id: 'b1-por-2204', subject: 'Português', lesson: '3ª aula', date: '22/04/2026', iso: '2026-04-22', pending: true },
                { id: 'b1-his-1704', subject: 'História', lesson: '4ª aula', date: '17/04/2026', iso: '2026-04-17' }
            ]
        },
        2: { subjects, records },
        // Períodos futuros: somente disciplinas, sem informações acadêmicas.
        3: {
            subjects: subjects.map(({ name, color }) => ({ name, color })),
            records: []
        },
        4: {
            subjects: subjects.map(({ name, color }) => ({ name, color })),
            records: []
        }
    };
    const currentAcademicTerm = 2;
    const allRecords = Object.values(terms).flatMap((term) => term.records);

    const storageKey = 'educa-faltas-contestacoes-demo-v1';
    const tableBody = root.querySelector('#attendance-subjects');
    const recordList = root.querySelector('#attendance-record-list');
    const dialog = root.querySelector('#attendance-dialog');
    const form = root.querySelector('#attendance-contest-form');
    const reason = root.querySelector('#attendance-reason');
    const feedback = root.querySelector('#attendance-feedback');
    const termButtons = root.querySelectorAll('[data-attendance-term]');
    let currentTerm = 2;
    let selectedRecord = null;
    let opener = null;
    let pendingIds = [];

    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        if (Array.isArray(saved)) {
            pendingIds = saved.filter((id) => allRecords.some((record) => record.id === id));
        }
    } catch {
        // Permite usar a simulação mesmo com armazenamento indisponível.
    }

    function getStatus(percent) {
        if (percent < 75) {
            return { label: 'Em risco', className: 'attendance-danger', color: '#d33246' };
        }
        if (percent < 90) {
            return { label: 'Atenção', className: 'attendance-warning', color: '#b97000' };
        }
        return { label: 'Regular', className: 'attendance-good', color: '#00966b' };
    }

    function renderRecords() {
        if (currentTerm > currentAcademicTerm) {
            recordList.innerHTML = '';
            return;
        }
        const currentRecords = terms[currentTerm]?.records || [];
        if (currentRecords.length === 0) {
            recordList.innerHTML = '<li class="attendance-empty">Nenhum registro disponível neste bimestre.</li>';
            return;
        }
        recordList.innerHTML = currentRecords.map((record) => {
            const pending = record.pending || pendingIds.includes(record.id);
            const action = pending
                ? '<span class="attendance-badge attendance-warning">Em análise</span>'
                : `<button type="button" class="attendance-contest" data-contest="${record.id}" aria-label="Contestar falta de ${record.subject}, ${record.date}">Contestar falta</button>`;
            return `
                <li class="attendance-record">
                    <span class="attendance-icon" aria-hidden="true">▦</span>
                    <div class="attendance-record-info">
                        <strong>${record.subject} · ${record.lesson}</strong>
                        <p><time datetime="${record.iso}">${record.date}</time> · Ausência registrada</p>
                    </div>
                    ${action}
                </li>
            `;
        }).join('');
    }

    function renderAttendance() {
        if (currentTerm > currentAcademicTerm) {
            // Campos vazios não representam zero faltas ou frequência de 0%.
            ['#attendance-average', '#attendance-total', '#attendance-risk'].forEach((selector) => {
                root.querySelector(selector).textContent = '';
            });
            root.querySelector('#attendance-term-label').textContent = `${currentTerm}º Bimestre`;
            root.querySelector('#attendance-empty').hidden = true;
            root.querySelector('.attendance-table-wrap').hidden = false;
            tableBody.innerHTML = terms[currentTerm].subjects.map((subject) => `
                <tr style="--subject-color: ${subject.color}">
                    <th scope="row"><span class="attendance-dot" aria-hidden="true"></span>${subject.name}</th>
                    <td aria-label="Ainda não disponível"></td>
                    <td class="attendance-percent" aria-label="Ainda não disponível"></td>
                    <td aria-label="Ainda não disponível"></td>
                    <td class="attendance-limit" aria-label="Ainda não disponível"></td>
                    <td aria-label="Ainda não disponível"></td>
                </tr>
            `).join('');
            renderRecords();
            return;
        }
        const data = terms[currentTerm]?.subjects || [];
        const available = data.length > 0;
        // Sem número de aulas por matéria, a presença geral é a média simples do exemplo.
        const average = available
            ? Math.round(data.reduce((sum, subject) => sum + subject.percent, 0) / data.length)
            : '—';
        root.querySelector('#attendance-average').textContent = available ? `${average}%` : '—';
        root.querySelector('#attendance-total').textContent = available
            ? data.reduce((sum, subject) => sum + subject.absences, 0)
            : '—';
        const riskCount = data.filter((subject) => subject.percent < 75).length;
        root.querySelector('#attendance-risk').textContent = available
            ? `${riskCount} ${riskCount === 1 ? 'matéria' : 'matérias'}`
            : '—';
        root.querySelector('#attendance-term-label').textContent = `${currentTerm}º Bimestre`;
        root.querySelector('#attendance-empty').hidden = available;
        root.querySelector('.attendance-table-wrap').hidden = !available;
        tableBody.innerHTML = data.map((subject) => {
            const status = getStatus(subject.percent);
            return `
                <tr style="--attendance-color: ${status.color}; --subject-color: ${subject.color}">
                    <th scope="row"><span class="attendance-dot" aria-hidden="true"></span>${subject.name}</th>
                    <td><div class="attendance-bar" aria-hidden="true"><span style="width: ${subject.percent}%"></span></div></td>
                    <td class="attendance-percent">${subject.percent}%</td>
                    <td class="${subject.absences ? 'attendance-absence-count' : 'attendance-no-absences'}">${subject.absences} ${subject.absences === 1 ? 'falta' : 'faltas'}</td>
                    <td class="attendance-limit">máx. ${subject.limit}</td>
                    <td><span class="attendance-badge ${status.className}">${status.label}</span></td>
                </tr>
            `;
        }).join('');
        renderRecords();
    }

    termButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const nextTerm = Number(button.dataset.attendanceTerm);
            if (!terms[nextTerm]) return;
            currentTerm = nextTerm;
            termButtons.forEach((item) => {
                item.setAttribute('aria-pressed', String(item === button));
            });
            renderAttendance();
            if (currentTerm > currentAcademicTerm) {
                feedback.textContent = `${currentTerm}º bimestre ainda não iniciado. Informações não disponíveis.`;
                return;
            }
            const data = terms[currentTerm].subjects;
            const total = data.reduce((sum, subject) => sum + subject.absences, 0);
            feedback.textContent = `${currentTerm}º bimestre: ${data.length} disciplinas e ${total} faltas. Dados demonstrativos.`;
        });
    });

    recordList.addEventListener('click', (event) => {
        if (currentTerm > currentAcademicTerm) return;
        const button = event.target.closest('[data-contest]');
        if (!button) return;
        selectedRecord = terms[currentTerm].records.find((record) => record.id === button.dataset.contest);
        if (!selectedRecord || selectedRecord.pending || pendingIds.includes(selectedRecord.id)) return;
        opener = button;
        form.reset();
        reason.setCustomValidity('');
        root.querySelector('#attendance-selected-record').textContent =
            `${selectedRecord.subject} · ${selectedRecord.lesson} · ${selectedRecord.date}`;
        dialog.showModal();
        reason.focus();
    });

    root.querySelector('#attendance-cancel').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
        reason.value = '';
        if (opener && opener.isConnected) {
            opener.focus();
        } else {
            root.querySelector('#attendance-content').focus();
        }
        selectedRecord = null;
    });
    reason.addEventListener('input', () => reason.setCustomValidity(''));

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (reason.value.trim().length < 10) {
            reason.setCustomValidity('Descreva o motivo com pelo menos 10 caracteres, além dos espaços.');
            reason.reportValidity();
            return;
        }
        if (!form.reportValidity() || !selectedRecord) return;
        if (!pendingIds.includes(selectedRecord.id)) pendingIds.push(selectedRecord.id);
        let saved = true;
        try {
            // Salva somente o identificador; não persiste o texto da justificativa.
            localStorage.setItem(storageKey, JSON.stringify(pendingIds));
        } catch {
            saved = false;
        }
        renderRecords();
        dialog.close();
        feedback.textContent = saved
            ? 'Contestação simulada: status Em análise salvo neste navegador. Nada foi enviado à secretaria.'
            : 'Contestação simulada nesta sessão. Não foi possível salvar o status no navegador. Nada foi enviado à secretaria.';
    });

    renderAttendance();
})();

/* ==========================================================================
   COMENTÁRIO: INÍCIO DA PARTE DE NOTAS — MÓDULO JAVASCRIPT DE NOTAS
   ========================================================================== */
(function initGrades() {
    const root = document.querySelector('.grades-page');
    if (!root) return;

    // Dados ilustrativos dos bimestres (o 2º bimestre reproduz exatamente a imagem PaginaNota.png)
    const termsData = {
        1: {
            termLabel: '1º Bimestre',
            subjects: [
                { name: 'Matemática', grade: 8.0, classAverage: 7.0, color: '#5046e5' },
                { name: 'Português', grade: 8.5, classAverage: 7.5, color: '#00a6c7' },
                { name: 'História', grade: 7.2, classAverage: 7.0, color: '#f59e0b' },
                { name: 'Física', grade: 7.0, classAverage: 6.8, color: '#10b981' },
                { name: 'Química', grade: 6.5, classAverage: 6.6, color: '#ef4444' },
                { name: 'Inglês', grade: 8.2, classAverage: 7.4, color: '#8b5cf6' },
                { name: 'Biologia', grade: 7.5, classAverage: 7.0, color: '#f97316' },
                { name: 'Geografia', grade: 7.8, classAverage: 7.2, color: '#0ea5e9' }
            ]
        },
        2: {
            termLabel: '2º Bimestre',
            subjects: [
                { name: 'Matemática', grade: 8.5, classAverage: 7.2, color: '#5046e5' },
                { name: 'Português', grade: 9.0, classAverage: 7.8, color: '#00a6c7' },
                { name: 'História', grade: 6.8, classAverage: 7.0, color: '#f59e0b' },
                { name: 'Física', grade: 7.4, classAverage: 6.9, color: '#10b981' },
                { name: 'Química', grade: 5.9, classAverage: 6.5, color: '#ef4444' },
                { name: 'Inglês', grade: 8.8, classAverage: 7.5, color: '#8b5cf6' },
                { name: 'Biologia', grade: 7.1, classAverage: 7.0, color: '#f97316' },
                { name: 'Geografia', grade: 8.2, classAverage: 7.3, color: '#0ea5e9' }
            ]
        },
        3: { termLabel: '3º Bimestre', subjects: [] },
        4: { termLabel: '4º Bimestre', subjects: [] }
    };
    const currentAcademicTerm = 2;
    // Reutiliza somente nomes e cores, nunca notas dos períodos anteriores.
    [3, 4].forEach((term) => {
        termsData[term].subjects = termsData[2].subjects.map(({ name, color }) => ({ name, color }));
    });

    let currentTerm = 2; // Padrão selecionado correspondente à imagem PaginaNota.png

    const termLabelEl = root.querySelector('#grades-term-label');
    const overallAverageEl = root.querySelector('#grades-overall-average');
    const aboveAverageEl = root.querySelector('#grades-above-average');
    const attentionCountEl = root.querySelector('#grades-attention-count');
    const tableBodyEl = root.querySelector('#grades-table-body');
    const visualGridEl = root.querySelector('#visual-performance-grid');
    const termButtons = root.querySelectorAll('[data-grade-term]');

    function renderGrades() {
        const data = termsData[currentTerm];
        if (!data) return;

        // Atualiza o subtítulo
        if (termLabelEl) {
            termLabelEl.textContent = data.termLabel;
        }

        if (currentTerm > currentAcademicTerm) {
            [overallAverageEl, aboveAverageEl, attentionCountEl].forEach((element) => {
                if (element) element.textContent = '';
            });
            if (tableBodyEl) {
                tableBodyEl.innerHTML = data.subjects.map((subject) => `
                    <tr>
                        <td>
                            <div class="grades-subject-cell">
                                <span class="grades-subject-dot" style="background-color: ${subject.color};"></span>
                                <span class="grades-subject-name">${subject.name}</span>
                            </div>
                        </td>
                        <td aria-label="Ainda não disponível"></td>
                        <td aria-label="Ainda não disponível"></td>
                        <td aria-label="Ainda não disponível"></td>
                        <td class="grades-status-cell" aria-label="Ainda não disponível"></td>
                    </tr>
                `).join('');
            }
            if (visualGridEl) {
                visualGridEl.innerHTML = data.subjects.map((subject) => `
                    <div class="visual-circle-item">
                        <div class="visual-circle" style="border-color: ${subject.color};" aria-label="Nota ainda não disponível">
                            <span></span>
                        </div>
                        <span class="visual-subject-label">${subject.name}</span>
                    </div>
                `).join('');
            }
            return;
        }

        const subjects = data.subjects;
        const totalSubjects = subjects.length;

        // Cálculos métricos
        const sumGrades = subjects.reduce((sum, item) => sum + item.grade, 0);
        const overallAvg = (sumGrades / totalSubjects).toFixed(1);
        const aboveAvgCount = subjects.filter((item) => item.grade >= 7.0).length;
        const attentionCount = subjects.filter((item) => item.grade < 7.0).length;

        if (overallAverageEl) {
            overallAverageEl.textContent = overallAvg;
        }
        if (aboveAverageEl) {
            aboveAverageEl.textContent = `${aboveAvgCount}/${totalSubjects}`;
        }
        if (attentionCountEl) {
            attentionCountEl.textContent = `${attentionCount} ${attentionCount === 1 ? 'matéria' : 'matérias'}`;
        }

        // Renderiza a tabela de notas
        if (tableBodyEl) {
            tableBodyEl.innerHTML = subjects.map((sub) => {
                const isApproved = sub.grade >= 7.0;
                const gradeClass = isApproved ? 'grades-val-good' : 'grades-val-warn';
                const statusBadgeClass = isApproved ? 'grades-badge-approved' : 'grades-badge-attention';
                const statusText = isApproved ? 'Aprovado' : 'Atenção';
                const progressWidth = Math.min(100, Math.max(0, (sub.grade / 10) * 100));

                return `
                    <tr>
                        <td>
                            <div class="grades-subject-cell">
                                <span class="grades-subject-dot" style="background-color: ${sub.color};"></span>
                                <span class="grades-subject-name">${sub.name}</span>
                            </div>
                        </td>
                        <td><span class="grades-val ${gradeClass}">${sub.grade.toFixed(1)}</span></td>
                        <td><span class="grades-val-avg">${sub.classAverage.toFixed(1)}</span></td>
                        <td>
                            <div class="grades-progress-bar">
                                <div class="grades-progress-fill" style="width: ${progressWidth}%; background-color: ${sub.color};"></div>
                            </div>
                        </td>
                        <td class="grades-status-cell">
                            <span class="grades-badge ${statusBadgeClass}">${statusText}</span>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        // Renderiza o painel "Desempenho Visual" (círculos com notas)
        if (visualGridEl) {
            visualGridEl.innerHTML = subjects.map((sub) => {
                return `
                    <div class="visual-circle-item">
                        <div class="visual-circle" style="border-color: ${sub.color};">
                            <span>${sub.grade.toFixed(1)}</span>
                        </div>
                        <span class="visual-subject-label">${sub.name}</span>
                    </div>
                `;
            }).join('');
        }
    }

    // Configura os botões de seleção de bimestre
    termButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const term = Number(btn.dataset.gradeTerm);
            if (!termsData[term]) return;

            currentTerm = term;
            termButtons.forEach((b) => {
                b.setAttribute('aria-pressed', String(b === btn));
            });

            renderGrades();
        });
    });

    // Renderiza inicialmente
    renderGrades();
})();
/* ==========================================================================
   FIM DA PARTE DE NOTAS — JAVASCRIPT
   ========================================================================== */

/* ==========================================================================
   TEMA CLARO E ESCURO / ACESSIBILIDADE / RESPONSIVIDADE / NOTIFICAÇÕES
   ========================================================================== */

// 1. GERENCIADOR DE TEMA CLARO E ESCURO
(function initThemeManager() {
    const STORAGE_KEY = 'educa-theme-preference';

    function getPreferredTheme() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved === 'dark' || saved === 'light') return saved;
        } catch {
            /* localStorage indisponível */
        }
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light';
    }

    function applyTheme(theme) {
        const isDark = theme === 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        if (document.body) {
            document.body.classList.toggle('dark-theme', isDark);
        }

        const buttons = document.querySelectorAll('.theme-toggle-btn');
        buttons.forEach((btn) => {
            btn.setAttribute('aria-label', isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro');
            btn.setAttribute('title', isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro');
            btn.setAttribute('aria-pressed', String(isDark));

            const icon = btn.querySelector('i');
            if (icon) {
                icon.className = isDark ? 'ph ph-sun' : 'ph ph-moon';
            }
            const text = btn.querySelector('.theme-text');
            if (text) {
                text.textContent = isDark ? 'Tema Claro' : 'Tema Escuro';
            }
        });

        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            /* localStorage indisponível */
        }
    }

    // Aplica imediatamente para evitar flash de tela
    const initialTheme = getPreferredTheme();
    applyTheme(initialTheme);

    document.addEventListener('DOMContentLoaded', () => {
        applyTheme(getPreferredTheme());

        document.querySelectorAll('.theme-toggle-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
                const next = current === 'dark' ? 'light' : 'dark';
                applyTheme(next);
            });
        });
    });

    // Sincroniza o tema entre abas/páginas abertas simultaneamente
    window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY && (e.newValue === 'dark' || e.newValue === 'light')) {
            applyTheme(e.newValue);
        }
    });
})();

// 2. RESPONSIVIDADE E MENU LATERAL MÓVEL (DRAWER)
(function initMobileNav() {
    document.addEventListener('DOMContentLoaded', () => {
        const menuBtn = document.querySelector('.mobile-menu-btn');
        const overlay = document.querySelector('.sidebar-overlay');
        const sidebar = document.querySelector('.sidebar');

        function toggleSidebar(open) {
            const shouldOpen = typeof open === 'boolean' ? open : !document.body.classList.contains('sidebar-open');
            document.body.classList.toggle('sidebar-open', shouldOpen);

            if (menuBtn) {
                menuBtn.setAttribute('aria-expanded', String(shouldOpen));
                menuBtn.setAttribute('aria-label', shouldOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
                const icon = menuBtn.querySelector('i');
                if (icon) {
                    icon.className = shouldOpen ? 'ph ph-x' : 'ph ph-list';
                }
            }
        }

        if (menuBtn) {
            menuBtn.addEventListener('click', () => toggleSidebar());
        }

        if (overlay) {
            overlay.addEventListener('click', () => toggleSidebar(false));
        }

        // Fecha ao pressionar ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
                toggleSidebar(false);
            }
        });

        // Fecha ao clicar em link no mobile
        if (sidebar) {
            sidebar.querySelectorAll('.nav-menu a').forEach((link) => {
                link.addEventListener('click', () => {
                    if (window.innerWidth <= 768) {
                        toggleSidebar(false);
                    }
                });
            });
        }
    });
})();

// 3. GERENCIADOR DE NOTIFICAÇÕES (MARCAR COMO LIDA E BOLINHA QUE SOME)
(function initNotificationsManager() {
    const STORAGE_KEY = 'educa-notificacoes-lidas-v1';

    function getReadIds() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY) || '["notif-5"]'; // notif-5 já começa lida por padrão
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : ['notif-5'];
        } catch {
            return ['notif-5'];
        }
    }

    function saveReadIds(ids) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
        } catch {
            /* localStorage indisponível */
        }
    }

    function updateSidebarBadges(unreadCount) {
        const dots = document.querySelectorAll('.sidebar-notif-dot');
        dots.forEach((dot) => {
            if (unreadCount > 0) {
                dot.classList.remove('hidden');
                dot.style.display = 'inline-block';
            } else {
                dot.classList.add('hidden');
                dot.style.display = 'none';
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        const notifItems = document.querySelectorAll('.notification-item');
        const badgeEl = document.getElementById('notifUnreadBadge');
        const markAllBtn = document.getElementById('markAllReadBtn');
        const resetBtn = document.getElementById('resetNotifBtn');
        const liveRegion = document.getElementById('accessibilityLiveRegion');

        function announce(text) {
            if (liveRegion) {
                liveRegion.textContent = text;
            }
        }

        function refreshUI() {
            const readIds = getReadIds();
            let unreadCount = 0;

            notifItems.forEach((item) => {
                const id = item.dataset.id;
                const dot = item.querySelector('.notif-dot');
                const btn = item.querySelector('.btn-mark-read');

                if (readIds.includes(id)) {
                    // Marcada como Lida: Remove classe unread e esconde a bolinha
                    item.classList.remove('unread');
                    if (dot) {
                        dot.classList.add('hidden');
                        dot.style.display = 'none'; // A BOLINHA SOME
                    }
                    if (btn) {
                        btn.innerHTML = '<i class="ph ph-check-circle" style="color: #10b981;"></i> <span class="btn-text">Lida</span>';
                        btn.setAttribute('aria-label', 'Notificação já lida');
                        btn.disabled = true;
                    }
                } else {
                    // Não lida: Mantém a bolinha visível
                    unreadCount++;
                    item.classList.add('unread');
                    if (dot) {
                        dot.classList.remove('hidden');
                        dot.style.display = 'inline-block'; // A BOLINHA APARECE
                    }
                    if (btn) {
                        btn.innerHTML = '<i class="ph ph-check"></i> <span class="btn-text">Marcar como lida</span>';
                        btn.setAttribute('aria-label', 'Marcar esta notificação como lida');
                        btn.disabled = false;
                    }
                }
            });

            if (badgeEl) {
                if (unreadCount > 0) {
                    badgeEl.textContent = `${unreadCount} não ${unreadCount === 1 ? 'lida' : 'lidas'}`;
                    badgeEl.style.display = 'inline-block';
                } else {
                    badgeEl.textContent = '0 não lidas';
                }
            }

            if (markAllBtn) {
                markAllBtn.disabled = unreadCount === 0;
                markAllBtn.style.opacity = unreadCount === 0 ? '0.6' : '1';
                markAllBtn.style.cursor = unreadCount === 0 ? 'default' : 'pointer';
            }

            updateSidebarBadges(unreadCount);
        }

        // Listener individual em cada botão "Marcar como lida"
        notifItems.forEach((item) => {
            const btn = item.querySelector('.btn-mark-read');
            const id = item.dataset.id;

            if (btn && id) {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const readIds = getReadIds();
                    if (!readIds.includes(id)) {
                        readIds.push(id);
                        saveReadIds(readIds);

                        // Animação imediata: a bolinha diminui e some!
                        const dot = item.querySelector('.notif-dot');
                        if (dot) {
                            dot.style.transform = 'scale(0)';
                            dot.style.opacity = '0';
                            setTimeout(() => {
                                dot.style.display = 'none';
                            }, 200);
                        }

                        refreshUI();
                        announce('Notificação marcada como lida com sucesso.');
                    }
                });
            }
        });

        // Clique no botão "Marcar todas como lidas"
        if (markAllBtn) {
            markAllBtn.addEventListener('click', () => {
                const allIds = Array.from(notifItems).map((i) => i.dataset.id).filter(Boolean);
                saveReadIds(allIds);

                // Todas as bolinhas somem imediatamente
                document.querySelectorAll('.notif-dot').forEach((dot) => {
                    dot.style.transform = 'scale(0)';
                    dot.style.opacity = '0';
                    setTimeout(() => {
                        dot.style.display = 'none';
                    }, 200);
                });

                refreshUI();
                announce('Todas as notificações foram marcadas como lidas.');
            });
        }

        // Restaurar estado para testes
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                saveReadIds([]);
                refreshUI();
                announce('Notificações restauradas como não lidas.');
            });
        }

        // Chamada inicial
        refreshUI();
    });
})();
