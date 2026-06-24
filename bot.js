// ─────────────────────────────────────────────────────────────────────────────
//  LÓGICA PRINCIPAL DO BOT — fluxo de conversa
// ─────────────────────────────────────────────────────────────────────────────

require('dotenv').config();
const axios = require('axios');
const msg = require('./mensagens');
const { getCotacoes, converter, detectarValorMoeda } = require('./cotacoes');
const { gerarQRCodePix, gerarPixCopiaCola } = require('./pix');
const { getSessao, setSessao, resetarSessao, ESTADOS } = require('./sessoes');

const TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const PIX_CHAVE = process.env.PIX_CHAVE || 'sua@chave.pix';
const PIX_NOME = process.env.PIX_NOME_BENEFICIARIO || 'Casa de Cambio';
const PIX_CIDADE = process.env.PIX_CIDADE || 'SAO PAULO';

const API = `https://graph.facebook.com/v19.0/${PHONE_ID}/messages`;
const MEDIA_API = `https://graph.facebook.com/v19.0/${PHONE_ID}/media`;

// ─── Enviar mensagem de texto ─────────────────────────────────────────────────
async function enviarTexto(telefone, texto) {
  await axios.post(API, {
    messaging_product: 'whatsapp',
    to: telefone,
    type: 'text',
    text: { preview_url: false, body: texto },
  }, { headers: { Authorization: `Bearer ${TOKEN}` } });
}

// ─── Enviar imagem (QR Code) ──────────────────────────────────────────────────
async function enviarImagem(telefone, buffer, legenda) {
  // 1. Fazer upload da imagem
  const FormData = require('form_data') || (() => {
    const fd = require('form-data');
    return fd;
  })();
  
  try {
    const fd = new (require('form-data'))();
    fd.append('messaging_product', 'whatsapp');
    fd.append('type', 'image/png');
    fd.append('file', buffer, { filename: 'pix-qr.png', contentType: 'image/png' });

    const upload = await axios.post(MEDIA_API, fd, {
      headers: { Authorization: `Bearer ${TOKEN}`, ...fd.getHeaders() },
    });

    const mediaId = upload.data.id;

    // 2. Enviar imagem via media ID
    await axios.post(API, {
      messaging_product: 'whatsapp',
      to: telefone,
      type: 'image',
      image: { id: mediaId, caption: legenda || '' },
    }, { headers: { Authorization: `Bearer ${TOKEN}` } });

  } catch (err) {
    console.error('Erro ao enviar imagem:', err.response?.data || err.message);
    // Fallback: envia o código copia-cola
    const copiaCola = gerarPixCopiaCola({ chave: PIX_CHAVE, nome: PIX_NOME, cidade: PIX_CIDADE });
    await enviarTexto(telefone,
      `📋 *PIX Copia e Cola:*\n\n\`${copiaCola}\`\n\n_Cole no app do seu banco em Pix → Copia e Cola_ 📱`
    );
  }
}

// ─── Fluxo PIX ────────────────────────────────────────────────────────────────
async function fluxoPix(telefone, valorBRL) {
  const cotacoes = getCotacoes();
  const valorBOB = converter(valorBRL, 'BRL', 'BOB');

  // Envia dados de texto com chave PIX
  await enviarTexto(telefone, msg.dados_pix(
    PIX_CHAVE, PIX_NOME,
    valorBRL.toFixed(2), 'BRL',
    valorBOB, 'BOB'
  ));

  setSessao(telefone, { estado: ESTADOS.ESPERANDO_COMPROVANTE, valorPendente: valorBRL, moedaPendente: 'BRL' });
}

async function fluxoQR(telefone, valor) {
  try {
    const { buffer } = await gerarQRCodePix({
      chave: PIX_CHAVE,
      nome: PIX_NOME,
      cidade: PIX_CIDADE,
      valor: valor || undefined,
    });
    await enviarImagem(telefone, buffer, '🔳 Escaneie com o app do seu banco → Pix → Pagar com QR Code');
    await enviarTexto(telefone, msg.qr_enviado());
    setSessao(telefone, { estado: ESTADOS.ESPERANDO_COMPROVANTE });
  } catch (err) {
    console.error('Erro ao gerar QR:', err);
    await enviarTexto(telefone, msg.erro_generico());
  }
}

// ─── Processador principal de mensagens ──────────────────────────────────────
async function processarMensagem(telefone, texto, tipo, nomeCliente) {
  const sessao = getSessao(telefone);
  const t = (texto || '').toLowerCase().trim();

  console.log(`[${telefone}] Estado: ${sessao.estado} | Msg: "${texto?.substring(0, 50)}"`);

  // ── Comprovante (imagem/documento recebido) ──────────────────────────────
  if (tipo === 'image' || tipo === 'document') {
    if (sessao.estado === ESTADOS.ESPERANDO_COMPROVANTE) {
      await enviarTexto(telefone, msg.comprovante_recebido());
      setSessao(telefone, { estado: ESTADOS.INICIO });
      return;
    }
    await enviarTexto(telefone, `Recebi sua imagem! 📷 Se for um comprovante, obrigado! Em breve vamos verificar.\n\nSe precisar de algo mais, é só me chamar! 😊`);
    return;
  }

  if (!texto) return;

  // ── Palavras que sempre resetam pro menu ─────────────────────────────────
  if (/^(menu|inicio|início|oi|olá|ola|bom dia|boa tarde|boa noite|hey|hello|hi)$/i.test(t)) {
    resetarSessao(telefone);
    await enviarTexto(telefone, msg.boas_vindas(nomeCliente));
    setSessao(telefone, { estado: ESTADOS.ESPERANDO_OPCAO });
    return;
  }

  // ── Atendente ─────────────────────────────────────────────────────────────
  if (/(atendente|humano|pessoa|falar com alguém|suporte)/i.test(t)) {
    await enviarTexto(telefone, msg.humano());
    setSessao(telefone, { estado: ESTADOS.ATENDENTE });
    return;
  }

  // ── Obrigado / encerramento ───────────────────────────────────────────────
  if (/(obrigad|valeu|thanks|tks|tchau|até logo)/i.test(t)) {
    await enviarTexto(telefone, msg.obrigado());
    resetarSessao(telefone);
    return;
  }

  // ─────────────────────────────────────────────────────────────────────────
  //  ESTADOS DA CONVERSA
  // ─────────────────────────────────────────────────────────────────────────

  // ── Estado: esperando comprovante ────────────────────────────────────────
  if (sessao.estado === ESTADOS.ESPERANDO_COMPROVANTE) {
    await enviarTexto(telefone, msg.aguardando_comprovante());
    return;
  }

  // ── Estado: esperando valor para câmbio ──────────────────────────────────
  if (sessao.estado === ESTADOS.ESPERANDO_VALOR) {
    const detectado = detectarValorMoeda(t);
    if (detectado && detectado.valor > 0) {
      let valorBRL = detectado.valor;
      if (detectado.moeda === 'BOB') {
        valorBRL = parseFloat(converter(detectado.valor, 'BOB', 'BRL'));
      }
      await fluxoPix(telefone, valorBRL);
      return;
    }
    await enviarTexto(telefone, `Não consegui identificar o valor. 😅\n\nPode me dizer assim:\n• *"500 reais"*\n• *"200 bolivianos"*\n• *"R$ 300"*`);
    return;
  }

  // ─────────────────────────────────────────────────────────────────────────
  //  RECONHECIMENTO DE INTENÇÃO (qualquer estado)
  // ─────────────────────────────────────────────────────────────────────────

  // ── Opção 1 / Cotação ────────────────────────────────────────────────────
  if (t === '1' || /(cotaç|taxa|câmbio|cambio|preço|preco|quanto|rate|dolar|euro|bolivian|real)/i.test(t)) {
    const c = getCotacoes();
    await enviarTexto(telefone, msg.cotacoes(c.BRL_BOB.toFixed(4), c.BOB_BRL.toFixed(4)));
    setSessao(telefone, { estado: ESTADOS.ESPERANDO_OPCAO });
    return;
  }

  // ── Opção 2 / PIX ────────────────────────────────────────────────────────
  if (t === '2' || /(pix|pagar|transferi|enviar|mandar dinheiro)/i.test(t)) {
    // Tenta detectar valor direto na mensagem
    const detectado = detectarValorMoeda(t);
    if (detectado && detectado.valor > 0) {
      let valorBRL = detectado.valor;
      if (detectado.moeda === 'BOB') {
        valorBRL = parseFloat(converter(detectado.valor, 'BOB', 'BRL'));
      }
      await fluxoPix(telefone, valorBRL);
    } else {
      await enviarTexto(telefone, msg.pedir_valor_pix());
      setSessao(telefone, { estado: ESTADOS.ESPERANDO_VALOR });
    }
    return;
  }

  // ── Opção 3 / QR Code ────────────────────────────────────────────────────
  if (t === '3' || /(qr|qrcode|qr code|código|codigo|escanear)/i.test(t) || /(sim.*qr|quero.*qr)/i.test(t)) {
    await fluxoQR(telefone, sessao.valorPendente);
    return;
  }

  // ── Opção 4 / Atendente ──────────────────────────────────────────────────
  if (t === '4') {
    await enviarTexto(telefone, msg.humano());
    setSessao(telefone, { estado: ESTADOS.ATENDENTE });
    return;
  }

  // ── Opção 5 / Horários ───────────────────────────────────────────────────
  if (t === '5' || /(horário|horario|endereço|endereco|localiz|onde fica|funcionamento)/i.test(t)) {
    await enviarTexto(telefone, msg.horarios());
    return;
  }

  // ── Valor numérico solto (o cliente mandou só o número) ──────────────────
  const detectado = detectarValorMoeda(t);
  if (detectado && detectado.valor > 0 && detectado.moeda) {
    let valorBRL = detectado.valor;
    if (detectado.moeda === 'BOB') {
      valorBRL = parseFloat(converter(detectado.valor, 'BOB', 'BRL'));
    }
    await fluxoPix(telefone, valorBRL);
    return;
  }

  // ── Fallback: boas vindas na primeira interação ───────────────────────────
  if (sessao.estado === ESTADOS.INICIO) {
    await enviarTexto(telefone, msg.boas_vindas(nomeCliente));
    setSessao(telefone, { estado: ESTADOS.ESPERANDO_OPCAO });
    return;
  }

  // ── Não entendeu ─────────────────────────────────────────────────────────
  await enviarTexto(telefone, msg.nao_entendeu());
}

module.exports = { processarMensagem };
