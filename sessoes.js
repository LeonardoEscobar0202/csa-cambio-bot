// ─────────────────────────────────────────────────────────────────────────────
//  GERENCIADOR DE SESSÕES (estado por usuário)
//  Armazena em memória — para produção, use Redis
// ─────────────────────────────────────────────────────────────────────────────

const sessoes = new Map();

const ESTADOS = {
  INICIO: 'inicio',
  ESPERANDO_OPCAO: 'esperando_opcao',
  ESPERANDO_VALOR: 'esperando_valor',
  ESPERANDO_MOEDA: 'esperando_moeda',
  ESPERANDO_COMPROVANTE: 'esperando_comprovante',
  ATENDENTE: 'atendente',
};

function getSessao(telefone) {
  if (!sessoes.has(telefone)) {
    sessoes.set(telefone, {
      estado: ESTADOS.INICIO,
      valorPendente: null,
      moedaPendente: null,
      ultimaMensagem: null,
      criadaEm: new Date(),
    });
  }
  return sessoes.get(telefone);
}

function setSessao(telefone, dados) {
  const atual = getSessao(telefone);
  sessoes.set(telefone, { ...atual, ...dados, ultimaMensagem: new Date() });
}

function resetarSessao(telefone) {
  sessoes.set(telefone, {
    estado: ESTADOS.INICIO,
    valorPendente: null,
    moedaPendente: null,
    ultimaMensagem: null,
    criadaEm: new Date(),
  });
}

// Limpa sessões inativas (mais de 2 horas)
setInterval(() => {
  const limite = 2 * 60 * 60 * 1000;
  for (const [tel, s] of sessoes.entries()) {
    if (s.ultimaMensagem && Date.now() - new Date(s.ultimaMensagem) > limite) {
      sessoes.delete(tel);
    }
  }
}, 30 * 60 * 1000);

module.exports = { getSessao, setSessao, resetarSessao, ESTADOS };
