// ─────────────────────────────────────────────────────────────────────────────
//  GERADOR DE QR CODE PIX — Padrão Banco Central do Brasil (EMV)
// ─────────────────────────────────────────────────────────────────────────────

const QRCode = require('qrcode');

/**
 * Monta o payload PIX conforme padrão EMV do Banco Central
 */
function gerarPayloadPix({ chave, nome, cidade, valor, txid = '***' }) {
  const formatarCampo = (id, valor) => {
    const tamanho = String(valor.length).padStart(2, '0');
    return `${id}${tamanho}${valor}`;
  };

  // Merchant Account Information (MAI) — PIX
  const gui = formatarCampo('00', 'BR.GOV.BCB.PIX');
  const chaveFormatada = formatarCampo('01', chave);
  const mai = formatarCampo('26', gui + chaveFormatada);

  // Campos obrigatórios
  const payloadFormatIndicator = formatarCampo('00', '01');
  const pointOfInitiation = formatarCampo('01', '12'); // 12 = único uso
  const merchantCategoryCode = formatarCampo('52', '0000');
  const transactionCurrency = formatarCampo('53', '986'); // BRL
  const transactionAmount = valor ? formatarCampo('54', Number(valor).toFixed(2)) : '';
  const countryCode = formatarCampo('58', 'BR');
  const merchantName = formatarCampo('59', nome.substring(0, 25));
  const merchantCity = formatarCampo('60', cidade.substring(0, 15));
  const txidFormatado = formatarCampo('05', txid.substring(0, 25));
  const additionalData = formatarCampo('62', txidFormatado);

  // Payload sem CRC
  const payloadSemCrc =
    payloadFormatIndicator +
    pointOfInitiation +
    mai +
    merchantCategoryCode +
    transactionCurrency +
    transactionAmount +
    countryCode +
    merchantName +
    merchantCity +
    additionalData +
    '6304'; // ID do CRC

  // CRC16-CCITT
  const crc = calcularCRC16(payloadSemCrc);
  return payloadSemCrc + crc;
}

/**
 * Calcula CRC16-CCITT (0xFFFF)
 */
function calcularCRC16(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
    }
  }
  return ((crc & 0xffff) >>> 0).toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Gera QR Code PIX como buffer de imagem PNG
 */
async function gerarQRCodePix({ chave, nome, cidade, valor }) {
  const payload = gerarPayloadPix({ chave, nome, cidade, valor });
  const buffer = await QRCode.toBuffer(payload, {
    errorCorrectionLevel: 'M',
    type: 'png',
    width: 512,
    margin: 2,
    color: { dark: '#1a1a2e', light: '#ffffff' },
  });
  return { buffer, payload };
}

/**
 * Retorna o payload PIX como texto (copia e cola)
 */
function gerarPixCopiaCola({ chave, nome, cidade, valor }) {
  return gerarPayloadPix({ chave, nome, cidade, valor });
}

module.exports = { gerarQRCodePix, gerarPixCopiaCola };
