// ============================================================
//  AutoTech – cadastro-cliente.js
//  Máscaras, validações e envio do cadastro de cliente
// ============================================================

// --- Referências ---
const form        = document.getElementById('cadastroForm');
const nomeInput   = document.getElementById('nome');
const emailInput  = document.getElementById('email');
const telInput    = document.getElementById('telefone');
const cpfInput    = document.getElementById('cpf');
const senhaInput  = document.getElementById('senha');
const toggleBtn   = document.getElementById('toggleSenha');
const eyeIcon     = document.getElementById('eyeIcon');
const feedback    = document.getElementById('feedback');
const btnCadastrar = document.getElementById('btnCadastrar');

const nomeErr   = document.getElementById('nomeErr');
const emailErr  = document.getElementById('emailErr');
const telErr    = document.getElementById('telefoneErr');
const cpfErr    = document.getElementById('cpfErr');
const senhaErr  = document.getElementById('senhaErr');

// --- Ícones de olho ---
const eyeOpen   = `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`;
const eyeClosed = `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>`;

// --- Mostrar/ocultar senha ---
toggleBtn.addEventListener('click', () => {
  const mostrar = senhaInput.type === 'password';
  senhaInput.type = mostrar ? 'text' : 'password';
  eyeIcon.innerHTML = mostrar ? eyeClosed : eyeOpen;
});

// ============================================================
//  MÁSCARAS DE INPUT
// ============================================================

/** Máscara de telefone: (XX) XXXXX-XXXX */
telInput.addEventListener('input', () => {
  let v = telInput.value.replace(/\D/g, ''); // remove tudo que não é dígito
  if (v.length > 11) v = v.slice(0, 11);

  if (v.length <= 10) {
    // Formato fixo: (XX) XXXX-XXXX
    v = v.replace(/^(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
  } else {
    // Celular: (XX) XXXXX-XXXX
    v = v.replace(/^(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
  }

  telInput.value = v;
});

/** Máscara de CPF: XXX.XXX.XXX-XX */
cpfInput.addEventListener('input', () => {
  let v = cpfInput.value.replace(/\D/g, '');
  if (v.length > 11) v = v.slice(0, 11);
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  cpfInput.value = v;
});

// ============================================================
//  VALIDAÇÕES
// ============================================================

function setError(input, msgEl, msg) {
  input.classList.add('error');
  msgEl.textContent = msg;
  msgEl.classList.add('visible');
}

function clearError(input, msgEl) {
  input.classList.remove('error');
  msgEl.classList.remove('visible');
}

function showFeedback(msg, tipo) {
  feedback.textContent = msg;
  feedback.className   = `feedback-banner ${tipo}`;
}

function hideFeedback() {
  feedback.className = 'feedback-banner';
}

function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Validação de CPF com algoritmo oficial */
function validarCPF(cpf) {
  cpf = cpf.replace(/\D/g, '');
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) soma += parseInt(cpf[i]) * (10 - i);
  let resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cpf[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) soma += parseInt(cpf[i]) * (11 - i);
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  return resto === parseInt(cpf[10]);
}

// Limpar erros ao digitar
[nomeInput, emailInput, telInput, cpfInput, senhaInput].forEach((el, i) => {
  const erros = [nomeErr, emailErr, telErr, cpfErr, senhaErr];
  el.addEventListener('input', () => clearError(el, erros[i]));
});

// ============================================================
//  ENVIO DO FORMULÁRIO
// ============================================================

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideFeedback();

  const nome     = nomeInput.value.trim();
  const email    = emailInput.value.trim();
  const telefone = telInput.value.trim();
  const cpf      = cpfInput.value.trim();
  const senha    = senhaInput.value;
  let valido     = true;

  // Validar campos
  if (!nome) {
    setError(nomeInput, nomeErr, 'O nome é obrigatório.');
    valido = false;
  }

  if (!validarEmail(email)) {
    setError(emailInput, emailErr, 'Informe um e-mail válido.');
    valido = false;
  }

  const telDigitos = telefone.replace(/\D/g, '');
  if (telDigitos.length < 10) {
    setError(telInput, telErr, 'Informe um telefone válido.');
    valido = false;
  }

  // CPF só valida se preenchido
  if (cpf && !validarCPF(cpf)) {
    setError(cpfInput, cpfErr, 'CPF inválido.');
    valido = false;
  }

  if (senha.length < 6) {
    setError(senhaInput, senhaErr, 'A senha deve ter pelo menos 6 caracteres.');
    valido = false;
  }

  if (!valido) return;

  // Botão de carregamento
  btnCadastrar.textContent = 'Criando conta...';
  btnCadastrar.classList.add('loading');

  try {
    const response = await fetch('/api/usuarios', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ nome, email, telefone, cpf, senha })
    });

    if (response.ok) {
      showFeedback('Conta criada! Redirecionando...', 'success');
      setTimeout(() => { window.location.href = '/cadastro-veiculo.html'; }, 800);
    } else {
      const data = await response.json().catch(() => ({}));
      showFeedback(data.mensagem || 'Erro ao criar conta. Tente novamente.', 'error');
    }

  } catch (err) {
    showFeedback('Não foi possível conectar ao servidor.', 'error');
  } finally {
    btnCadastrar.textContent = 'Criar conta';
    btnCadastrar.classList.remove('loading');
  }
});
