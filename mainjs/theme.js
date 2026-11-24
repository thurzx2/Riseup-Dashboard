(function () {
    'use strict';

    const STORAGE_KEY = 'educa-theme-preference';

    function isValidTheme(theme) {
        return theme === 'light' || theme === 'dark';
    }

    function readTheme() {
        try {
            const savedTheme = localStorage.getItem(STORAGE_KEY);
            if (isValidTheme(savedTheme)) return savedTheme;
        } catch (error) {
            console.warn('Não foi possível ler o tema salvo no armazenamento local.', error);
        }

        try {
            const sessionTheme = sessionStorage.getItem(STORAGE_KEY);
            if (isValidTheme(sessionTheme)) return sessionTheme;
        } catch (error) {
            console.warn('Não foi possível ler o tema salvo nesta sessão.', error);
        }

        return 'light';
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (localStorageError) {
            try {
                sessionStorage.setItem(STORAGE_KEY, theme);
                console.warn('O tema será mantido nesta sessão, mas o armazenamento local está indisponível.', localStorageError);
            } catch (sessionStorageError) {
                console.error('Não foi possível salvar a preferência de tema.', {
                    localStorageError,
                    sessionStorageError,
                });
            }
            return;
        }

        try {
            sessionStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            console.warn('Não foi possível limpar a cópia temporária do tema.', error);
        }
    }

    function applyTheme(theme) {
        const selectedTheme = isValidTheme(theme) ? theme : 'light';
        const isDark = selectedTheme === 'dark';

        document.documentElement.setAttribute('data-theme', selectedTheme);
        document.documentElement.style.colorScheme = selectedTheme;
        document.body?.classList.toggle('dark-theme', isDark);

        document.querySelectorAll('.theme-toggle-btn').forEach((button) => {
            button.setAttribute('aria-pressed', String(isDark));
            button.setAttribute('aria-label', isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro');
            button.setAttribute('title', isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro');

            const icon = button.querySelector('i');
            if (icon) icon.className = isDark ? 'ph ph-sun' : 'ph ph-moon';

            const text = button.querySelector('.theme-text');
            if (text) text.textContent = isDark ? 'Tema Claro' : 'Tema Escuro';
        });
    }

    function selectTheme(theme) {
        const selectedTheme = isValidTheme(theme) ? theme : 'light';
        saveTheme(selectedTheme);
        applyTheme(selectedTheme);
    }

    function initializeThemeControls() {
        applyTheme(readTheme());

        document.querySelectorAll('.theme-toggle-btn').forEach((button) => {
            if (button.dataset.themeBound === 'true') return;

            button.dataset.themeBound = 'true';
            button.addEventListener('click', () => {
                const currentTheme = document.documentElement.getAttribute('data-theme');
                selectTheme(currentTheme === 'dark' ? 'light' : 'dark');
            });
        });
    }

    applyTheme(readTheme());

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeThemeControls, { once: true });
    } else {
        initializeThemeControls();
    }

    window.addEventListener('pageshow', () => applyTheme(readTheme()));

    window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEY) {
            applyTheme(isValidTheme(event.newValue) ? event.newValue : 'light');
        }
    });
})();
