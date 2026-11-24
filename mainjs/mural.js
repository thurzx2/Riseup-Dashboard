document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('noticeSearch');
    const filterSelect = document.getElementById('noticeFilter');
    const cards = Array.from(document.querySelectorAll('.notice-card'));
    const count = document.getElementById('noticeCount');
    const emptyState = document.getElementById('emptyNotices');

    // Mantém o estado de leitura neste navegador, mesmo após atualizar a página.
    cards.forEach((card, index) => {
        const button = card.querySelector('.notice-read-btn');
        const storageKey = `educamais-aviso-lido-${index}`;
        const wasRead = localStorage.getItem(storageKey) === 'true';
        setReadState(card, button, wasRead);

        button.addEventListener('click', () => {
            const nextState = button.getAttribute('aria-pressed') !== 'true';
            setReadState(card, button, nextState);
            localStorage.setItem(storageKey, String(nextState));
        });
    });

    function setReadState(card, button, isRead) {
        card.classList.toggle('is-read', isRead);
        button.setAttribute('aria-pressed', String(isRead));
        button.textContent = isRead ? 'Lido ✓' : 'Marcar como lido';
    }

    function filterNotices() {
        const term = searchInput.value.trim().toLocaleLowerCase('pt-BR');
        const category = filterSelect.value;
        let visible = 0;

        cards.forEach(card => {
            const text = `${card.dataset.search || ''} ${card.innerText}`.toLocaleLowerCase('pt-BR');
            const matchesTerm = !term || text.includes(term);
            const matchesCategory = category === 'todos' || card.dataset.category === category;
            const show = matchesTerm && matchesCategory;
            card.hidden = !show;
            if (show) visible++;
        });

        count.textContent = `${visible} ${visible === 1 ? 'aviso' : 'avisos'}`;
        emptyState.hidden = visible !== 0;
    }

    searchInput.addEventListener('input', filterNotices);
    filterSelect.addEventListener('change', filterNotices);
    filterNotices();
});
