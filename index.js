// ─────────────────────────────────────────────────────────────────────────────
//  SERVIDOR PRINCIPAL — Casa de Câmbio WhatsApp Bot
//  WhatsApp Cloud API (Meta) + PIX BRL/BOB
// ─────────────────────────────────────────────────────────────────────────────

require('dotenv').config();
const express = require('express');
const { processarMensagem } = require('./bot');
const { setCotacoes, getCotacoes } = require('./cotacoes');

const app = express();
app.use(express.json());

const WEBHOOK_VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN || 'minha_senha_secreta';
const PORT = process.env.PORT || 3000;

// ─── Verificação do webhook (Meta exige isso na configuração) ─────────────────
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === WEBHOOK_VERIFY_TOKEN) {
    console.log('✅ Webhook verificado pela Meta!');
    res.status(200).send(challenge);
  } else {
    console.warn('❌ Token de verificação incorreto');
    res.sendStatus(403);
  }
});

// ─── Receber mensagens do WhatsApp ────────────────────────────────────────────
app.post('/webhook', async (req, res) => {
  res.sendStatus(200); // Responde imediatamente para a Meta não reenviar

  try {
    const body = req.body;
    if (body.object !== 'whatsapp_business_account') return;

    for (const entry of body.entry || []) {
      for (const change of entry.changes || []) {
        const value = change.value;
        if (!value?.messages?.length) continue;

        for (const mensagem of value.messages) {
          const telefone = mensagem.from;
          const tipo = mensagem.type;
          const nomeCliente = value.contacts?.[0]?.profile?.name || '';

          let texto = null;
          if (tipo === 'text') {
            texto = mensagem.text?.body;
          } else if (tipo === 'interactive') {
            texto = mensagem.interactive?.button_reply?.id ||
                    mensagem.interactive?.list_reply?.id || '';
          }

          console.log(`📩 Mensagem de ${nomeCliente} (${telefone}): ${texto || `[${tipo}]`}`);
          await processarMensagem(telefone, texto, tipo, nomeCliente);
        }
      }
    }
  } catch (err) {
    console.error('❌ Erro ao processar webhook:', err);
  }
});

// ─── Endpoint admin: atualizar cotações ───────────────────────────────────────
// POST /admin/cotacao  body: { brlBob: 1.40, bobBrl: 0.71 }
app.post('/admin/cotacao', (req, res) => {
  const adminKey = req.headers['x-admin-key'];
  if (adminKey !== process.env.ADMIN_KEY) {
    return res.status(401).json({ erro: 'Não autorizado' });
  }
  const { brlBob, bobBrl } = req.body;
  if (!brlBob || !bobBrl) {
    return res.status(400).json({ erro: 'Informe brlBob e bobBrl' });
  }
  setCotacoes(brlBob, bobBrl);
  res.json({ ok: true, cotacoes: getCotacoes() });
});

// ─── Status ────────────────────────────────────────────────────────────────────
app.get('/status', (req, res) => {
  res.json({
    status: 'online 🟢',
    cotacoes: getCotacoes(),
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`\n🤖 Bot Casa de Câmbio rodando na porta ${PORT}`);
  console.log(`📡 Webhook: POST /webhook`);
  console.log(`📊 Status:  GET  /status`);
  console.log(`💹 Cotação: POST /admin/cotacao\n`);
});
