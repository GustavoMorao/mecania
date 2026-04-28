// ============================================================
//  AutoTech – login.js
//  Validação e envio do formulário de login
// ============================================================

// --- Referências aos elementos da tela ---
const form       = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const senhaInput = document.getElementById('senha');
const emailErr   = document.getElementById('emailErr');
const senhaErr   = document.getElementById('senhaErr');
const toggleBtn  = document.getElementById('toggleSenha');
const eyeIcon    = document.getElementById('eyeIcon');
const feedback   = document.getElementById('feedback');
const btnEntrar  = document.getElementById('btnEntrar');

// --- Ícones SVG do olho (aberto / fechado) ---
const eyeOpen = `
  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
  <circle cx="12" cy="12" r="3"/>
`;
const eyeClosed = `
  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
  <line x1="1" y1="1" x2="23" y2="23"/>
`;

// --- Alternar visibilidade da senha ---
toggleBtn.addEventListener('click', () => {
  const mostrar = senhaInput.type === 'password';
  senhaInput.type = mostrar ? 'text' : 'password';
  eyeIcon.innerHTML = mostrar ? eyeClosed : eyeOpen;
});

// --- Funções auxiliares de validação ---

/** Verifica se o e-mail tem formato válido */
function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Marca campo como inválido com mensagem de erro */
function setError(input, msgEl, msg) {
  input.classList.add('error');
  msgEl.textContent = msg;
  msgEl.classList.add('visible');
}

/** Remove o estado de erro do campo */
function clearError(input, msgEl) {
  input.classList.remove('error');
  msgEl.classList.remove('visible');
}

/** Exibe o banner de feedback (sucesso ou erro) */
function showFeedback(msg, tipo) {
  feedback.textContent = msg;
  feedback.className   = `feedback-banner ${tipo}`;
}

/** Esconde o banner de feedback */
function hideFeedback() {
  feedback.className = 'feedback-banner';
}

// --- Limpar erros ao digitar ---
emailInput.addEventListener('input', () => clearError(emailInput, emailErr));
senhaInput.addEventListener('input', () => clearError(senhaInput, senhaErr));

// --- Envio do formulário ---
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideFeedback();

  const email = emailInput.value.trim();
  const senha = senhaInput.value;
  let valido  = true;

  // Validar e-mail
  if (!validarEmail(email)) {
    setError(emailInput, emailErr, 'Informe um e-mail válido.');
    valido = false;
  }

  // Validar senha
  if (!senha) {
    setError(senhaInput, senhaErr, 'A senha é obrigatória.');
    valido = false;
  }

  if (!valido) return;

  // Feedback de carregamento no botão
  btnEntrar.textContent = 'Entrando...';
  btnEntrar.classList.add('loading');

  try {
    // Enviar dados para o backend Java
    const response = await fetch('/api/login', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email, senha })
    });

    if (response.ok) {
      // Sucesso: redirecionar para o dashboard
      showFeedback('Login realizado! Redirecionando...', 'success');
      setTimeout(() => { window.location.href = '/dashboard.html'; }, 800);
    } else {
      // Erro retornado pela API
      const data = await response.json().catch(() => ({}));
      showFeedback(data.mensagem || 'E-mail ou senha incorretos.', 'error');
    }

  } catch (err) {
    // Erro de rede / servidor indisponível
    showFeedback('Não foi possível conectar ao servidor.', 'error');
  } finally {
    btnEntrar.textContent = 'Entrar';
    btnEntrar.classList.remove('loading');
  }
});
