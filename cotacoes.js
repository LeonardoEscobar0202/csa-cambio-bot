// ─────────────────────────────────────────────────────────────────────────────
//  COTAÇÕES BRL / BOB
//  Você pode conectar a uma API real aqui, ou atualizar manualmente
// ─────────────────────────────────────────────────────────────────────────────

// Cotações manuais — atualize aqui todos os dias
// Para automatizar, substitua pelos valores de uma API (ex: Open Exchange Rates)
let cotacoesManual = {
  BRL_BOB: 1.40,  // 1 Real = X Bolivianos
  BOB_BRL: 0.71,  // 1 Boliviano = X Reais
  atualizadoEm: new Date().toISOString(),
};

/**
 * Retorna as cotações atuais
 */
function getCotacoes() {
  return cotacoesManual;
}

/**
 * Atualiza cotações manualmente (pode ser chamado via endpoint /admin/cotacao)
 */
function setCotacoes(brlBob, bobBrl) {
  cotacoesManual = {
    BRL_BOB: parseFloat(brlBob),
    BOB_BRL: parseFloat(bobBrl),
    atualizadoEm: new Date().toISOString(),
  };
}

/**
 * Converte um valor entre moedas
 * @param {number} valor
 * @param {'BRL'|'BOB'} de
 * @param {'BRL'|'BOB'} para
 */
function converter(valor, de, para) {
  const c = getCotacoes();
  if (de === 'BRL' && para === 'BOB') return (valor * c.BRL_BOB).toFixed(2);
  if (de === 'BOB' && para === 'BRL') return (valor * c.BOB_BRL).toFixed(2);
  return valor.toFixed(2);
}

/**
 * Detecta moeda e valor numa mensagem de texto
 * Ex: "500 reais", "200 bolivianos", "R$ 300", "Bs 150"
 */
function detectarValorMoeda(texto) {
  const t = texto.toLowerCase().replace(/[.,]/g, '');
  const numero = t.match(/[\d]+/);
  if (!numero) return null;
  const valor = parseFloat(numero[0]);

  if (/(real|reais|brl|r\$)/i.test(t)) return { valor, moeda: 'BRL' };
  if (/(boliviano|bolivianos|bob|bs\.?)/i.test(t)) return { valor, moeda: 'BOB' };
  return { valor, moeda: null }; // valor sem moeda definida
}

module.exports = { getCotacoes, setCotacoes, converter, detectarValorMoeda };
