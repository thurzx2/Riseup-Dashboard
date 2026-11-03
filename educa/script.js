// Função para alternar entre os cartões de Login e Recuperação de Senha
function showScreen(screen) {
  const loginCard = document.getElementById('loginCard');
  const resetCard = document.getElementById('resetCard');

  if (!loginCard || !resetCard) return;

  if (screen === 'reset') {
    loginCard.classList.add('hidden');
    resetCard.classList.remove('hidden');
  } else {
    resetCard.classList.add('hidden');
    loginCard.classList.remove('hidden');
  }
}