// ============================================================
//  AutoTech – dashboard.js
//  Simula dados do backend e preenche a interface do dashboard
// ============================================================

// ============================================================
//  DADOS SIMULADOS (substituir por chamadas fetch ao backend)
// ============================================================
const dadosDashboard = {
  usuario: {
    nome: 'João'
  },

  veiculo: {
    nome:  'Chevrolet Onix 2020',
    placa: 'XYZ-1234',
    orcamento: 'aprovado' // 'aprovado' | 'pendente' | 'recusado'
  },

  // Índice da etapa atual (0=Recebido, 1=Diagnóstico, 2=Manutenção, 3=Pronto)
  etapaAtual: 1,

  etapas: [
    { label: 'Recebido',       desc: 'Veículo entregue na oficina.',     data: '22/04/2026', hora: '09:00' },
    { label: 'Em diagnóstico', desc: 'Identificando problemas no veículo.', data: '22/04/2026', hora: '10:15' },
    { label: 'Em manutenção',  desc: 'Realizando os reparos necessários.', data: null, hora: null },
    { label: 'Pronto',         desc: 'Veículo pronto para retirada.',     data: null, hora: null }
  ],

  previsao: {
    data:       '23/04/2026',
    diaSemana:  'Quarta-feira',
    relativo:   'Amanhã' // 'Hoje' | 'Amanhã' | null
  },

  servicos: [
    'Troca da junta da tampa do motor',
    'Troca de óleo e revisão do motor'
  ],

  notificacoes: 2
};

// ============================================================
//  RENDERIZAÇÃO
// ============================================================

/**
 * Preenche o nome do usuário no header
 */
function renderUsuario() {
  const el = document.getElementById('userName');
  if (el) el.textContent = `Olá, ${dadosDashboard.usuario.nome}`;
}

/**
 * Preenche os dados do veículo
 */
function renderVeiculo() {
  const { nome, placa, orcamento } = dadosDashboard.veiculo;

  document.getElementById('vehicleName').textContent  = nome;
  document.getElementById('vehiclePlate').textContent = placa;

  const badge = document.getElementById('vehicleBadge');
  if (orcamento === 'aprovado') {
    badge.className = 'badge badge-green';
    badge.innerHTML = `
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"/>
      </svg> Orçamento aprovado`;
  } else {
    badge.className = 'badge badge-orange';
    badge.textContent = 'Orçamento pendente';
  }
}

/**
 * Preenche e anima a barra de progresso das etapas
 */
function renderEtapas() {
  const { etapaAtual, etapas } = dadosDashboard;

  etapas.forEach((etapa, i) => {
    const stepEl = document.getElementById(`step${i}`);
    const dateEl = document.getElementById(`date${i}`);

    if (!stepEl) return;

    // Define classe da etapa
    if (i < etapaAtual)      stepEl.className = 'step done';
    else if (i === etapaAtual) stepEl.className = 'step active';
    else                      stepEl.className = 'step';

    // Data/hora abaixo do ícone
    if (dateEl) {
      dateEl.textContent = etapa.data
        ? `${etapa.data}\n${etapa.hora}`
        : '–';
    }
  });

  // Largura da linha de progresso preenchida
  // Cada etapa vale 1/3 da linha total (entre 4 etapas há 3 segmentos)
  const progressLine = document.getElementById('progressLine');
  if (progressLine) {
    const pct = (etapaAtual / (etapas.length - 1)) * 100;
    // Animação: começa em 0 e vai até o valor real
    progressLine.style.width = '0%';
    setTimeout(() => {
      progressLine.style.width = `${pct}%`;
    }, 200);
  }

  // Alerta de status atual
  const etapaCorrente = etapas[etapaAtual];
  document.getElementById('alertStatus').textContent = etapaCorrente.label;
  document.getElementById('alertDesc').textContent   = etapaCorrente.desc;
}

/**
 * Preenche os dados de previsão
 */
function renderPrevisao() {
  const { data, diaSemana, relativo } = dadosDashboard.previsao;
  document.getElementById('forecastDate').textContent = data;
  document.getElementById('forecastDay').textContent  = diaSemana;

  const badge = document.getElementById('forecastBadge');
  if (relativo) {
    badge.textContent = relativo;
    badge.style.display = 'inline-flex';
  } else {
    badge.style.display = 'none';
  }
}

/**
 * Preenche a lista de serviços
 */
function renderServicos() {
  const lista = document.getElementById('serviceList');
  if (!lista) return;

  lista.innerHTML = dadosDashboard.servicos
    .map(s => `<li>${s}</li>`)
    .join('');
}

/**
 * Renderiza a timeline de atualizações recentes
 *
 * Ícones SVG de cada tipo de etapa
 */
function renderTimeline() {
  const tl = document.getElementById('timeline');
  if (!tl) return;

  const { etapas, etapaAtual } = dadosDashboard;

  // Mapear ícones por etapa
  const icones = [
    // Recebido: carro
    `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h5l3 3v5h-8V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`,
    // Diagnóstico: lupa
    `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    // Manutenção: chave
    `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    // Pronto: check
    `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
  ];

  // Determinar classe de cor do ícone
  function corIcone(i) {
    if (i < etapaAtual)       return 'green';
    if (i === etapaAtual)     return 'orange';
    return 'gray';
  }

  tl.innerHTML = etapas.map((etapa, i) => `
    <div class="tl-item">
      <div class="tl-icon ${corIcone(i)}">${icones[i]}</div>
      <div class="tl-text">
        <strong>${etapa.label}</strong>
        <span>${etapa.data ? `${etapa.data} às ${etapa.hora}` : 'Aguardando'}</span>
      </div>
    </div>
  `).join('');
}

/**
 * Atualiza o badge de notificações
 */
function renderNotificacoes() {
  const badge = document.getElementById('notifCount');
  if (badge) {
    badge.textContent = dadosDashboard.notificacoes;
    badge.style.display = dadosDashboard.notificacoes > 0 ? 'flex' : 'none';
  }
}

// ============================================================
//  INICIALIZAÇÃO: chama todas as funções de render
// ============================================================
function init() {
  renderUsuario();
  renderVeiculo();
  renderEtapas();
  renderPrevisao();
  renderServicos();
  renderTimeline();
  renderNotificacoes();
}

// Executa após o DOM estar carregado
document.addEventListener('DOMContentLoaded', init);
