// ============================================================
//  AutoTech – cadastro-veiculo.js
//  Validações, máscara de placa e envio do formulário
// ============================================================

// --- Referências ---
const form      = document.getElementById('veiculoForm');
const placaInput  = document.getElementById('placa');
const marcaInput  = document.getElementById('marca');
const modeloInput = document.getElementById('modelo');
const corInput    = document.getElementById('cor');
const anoInput    = document.getElementById('ano');
const feedback    = document.getElementById('feedback');
const btnVeiculo  = document.getElementById('btnVeiculo');

const placaErr  = document.getElementById('placaErr');
const marcaErr  = document.getElementById('marcaErr');
const modeloErr = document.getElementById('modeloErr');
const corErr    = document.getElementById('corErr');
const anoErr    = document.getElementById('anoErr');

// ============================================================
//  MÁSCARA DE PLACA
//  Aceita formato antigo (AAA-9999) e Mercosul (AAA1A11)
// ============================================================
placaInput.addEventListener('input', () => {
  let v = placaInput.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  if (v.length > 7) v = v.slice(0, 7);

  // Adiciona hífen após as 3 primeiras letras
  if (v.length > 3) {
    v = v.slice(0, 3) + v.slice(3);
  }

  placaInput.value = v;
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

/**
 * Valida placa no formato antigo (ABC1234) ou Mercosul (ABC1D23)
 * Aceita com ou sem hífen
 */
function validarPlaca(placa) {
  const limpa = placa.replace('-', '');
  const antigo    = /^[A-Z]{3}\d{4}$/;
  const mercosul  = /^[A-Z]{3}\d[A-Z]\d{2}$/;
  return antigo.test(limpa) || mercosul.test(limpa);
}

// Limpar erros ao digitar
const campos = [placaInput, marcaInput, modeloInput, corInput, anoInput];
const erros  = [placaErr,  marcaErr,  modeloErr,  corErr,  anoErr];

campos.forEach((el, i) => {
  el.addEventListener('input', () => clearError(el, erros[i]));
});

// ============================================================
//  ENVIO DO FORMULÁRIO
// ============================================================

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideFeedback();

  const placa  = placaInput.value.trim().toUpperCase();
  const marca  = marcaInput.value.trim();
  const modelo = modeloInput.value.trim();
  const cor    = corInput.value.trim();
  const ano    = parseInt(anoInput.value.trim(), 10);
  const anoAtual = new Date().getFullYear();
  let valido = true;

  // Validar placa
  if (!validarPlaca(placa)) {
    setError(placaInput, placaErr, 'Informe uma placa válida (ex: ABC1D23 ou ABC1234).');
    valido = false;
  }

  if (!marca) {
    setError(marcaInput, marcaErr, 'A marca é obrigatória.');
    valido = false;
  }

  if (!modelo) {
    setError(modeloInput, modeloErr, 'O modelo é obrigatório.');
    valido = false;
  }

  if (!cor) {
    setError(corInput, corErr, 'A cor é obrigatória.');
    valido = false;
  }

  // Ano deve ser numérico e dentro de um intervalo razoável
  if (isNaN(ano) || ano < 1960 || ano > anoAtual + 1) {
    setError(anoInput, anoErr, `Informe um ano entre 1960 e ${anoAtual + 1}.`);
    valido = false;
  }

  if (!valido) return;

  // Botão de carregamento
  btnVeiculo.textContent = 'Cadastrando...';
  btnVeiculo.classList.add('loading');

  try {
    const response = await fetch('/api/veiculos', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ placa, marca, modelo, cor, ano })
    });

    if (response.ok) {
      showFeedback('Veículo cadastrado! Redirecionando...', 'success');
      setTimeout(() => { window.location.href = '/dashboard.html'; }, 800);
    } else {
      const data = await response.json().catch(() => ({}));
      showFeedback(data.mensagem || 'Erro ao cadastrar veículo. Tente novamente.', 'error');
    }

  } catch (err) {
    showFeedback('Não foi possível conectar ao servidor.', 'error');
  } finally {
    btnVeiculo.textContent = 'Cadastrar veículo';
    btnVeiculo.classList.remove('loading');
  }
});
