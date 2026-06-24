// ─────────────────────────────────────────────────────────────────────────────
//  MENSAGENS EM PORTUGUÊS CALOROSO — Casa de Câmbio
//  Edite aqui os textos sem precisar mexer no código principal
// ─────────────────────────────────────────────────────────────────────────────

const nome = process.env.NOMBRE_NEGOCIO || 'Casa de Câmbio';
const horario = process.env.HORARIO || 'Segunda a sexta 9h–18h | Sábados 9h–13h';

module.exports = {

  boas_vindas: (nomeCliente) =>
    `Olá${nomeCliente ? ', ' + nomeCliente : ''}! 😊\n\n` +
    `Seja muito bem-vindo(a) à *${nome}*! 🌟\n\n` +
    `Estou aqui pra te ajudar com tudo que precisar. O que você gostaria de fazer hoje?\n\n` +
    `1️⃣ Ver cotações do dia\n` +
    `2️⃣ Fazer um câmbio via *PIX*\n` +
    `3️⃣ Solicitar QR Code PIX\n` +
    `4️⃣ Falar com atendente\n` +
    `5️⃣ Horários e localização\n\n` +
    `_É só digitar o número da opção ou me contar o que precisa! 😄_`,

  menu_rapido: () =>
    `Claro! Me conta o que você precisa:\n\n` +
    `1️⃣ Cotações do dia\n` +
    `2️⃣ Câmbio via PIX\n` +
    `3️⃣ QR Code PIX\n` +
    `4️⃣ Falar com atendente\n` +
    `5️⃣ Horários e localização`,

  cotacoes: (brlBob, bobBrl) =>
    `📊 *Cotações de hoje*\n\n` +
    `🇧🇷 *BRL → BOB*\n` +
    `1 Real = *${brlBob} Bolivianos*\n\n` +
    `🇧🇴 *BOB → BRL*\n` +
    `1 Boliviano = *${bobBrl} Reais*\n\n` +
    `⏰ _Cotações atualizadas às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}h_\n\n` +
    `Quer fazer um câmbio agora? É só me dizer o valor! 😊`,

  pedir_valor_pix: () =>
    `💸 Ótimo! Vamos fazer o seu câmbio via PIX.\n\n` +
    `Me diga: *quanto você quer enviar?*\n\n` +
    `Exemplo:\n` +
    `• _"500 reais"_ → te mando os bolivianos\n` +
    `• _"200 bolivianos"_ → te mando os reais\n\n` +
    `_Assim que confirmar, te mando os dados PIX pra transferência! 🙌_`,

  dados_pix: (chavePix, nomeBeneficiario, valor, moedaOrigem, valorConvertido, moedaDestino) =>
    `✅ *Dados para o seu PIX*\n\n` +
    `💰 *Você envia:* R$ ${valor} (${moedaOrigem})\n` +
    `💱 *Você recebe:* ${valorConvertido} ${moedaDestino}\n\n` +
    `━━━━━━━━━━━━━━━━━━━━━\n` +
    `🔑 *Chave PIX:*\n` +
    `\`${chavePix}\`\n\n` +
    `👤 *Beneficiário:* ${nomeBeneficiario}\n` +
    `━━━━━━━━━━━━━━━━━━━━━\n\n` +
    `📌 _Após o envio, me manda o comprovante aqui pra eu confirmar tudo certinho!_\n\n` +
    `Quer também o *QR Code* pra facilitar? 😊 Digite *3* ou *"sim, quero o QR"*`,

  qr_enviado: () =>
    `📲 *Aqui está seu QR Code PIX!*\n\n` +
    `É só abrir o app do seu banco, escolher *Pix → Pagar com QR Code* e apontar a câmera. 📷\n\n` +
    `_Após pagar, me manda o comprovante pra eu liberar sua operação rapidinho!_ ✅`,

  aguardando_comprovante: () =>
    `Perfeito! Estou aguardando seu comprovante. 🧾\n\n` +
    `Assim que receber, processo sua operação na hora! 🚀`,

  comprovante_recebido: () =>
    `✅ *Comprovante recebido!*\n\n` +
    `Obrigado pela confiança! Estou verificando e já te retorno em instantes. 😊\n\n` +
    `_Tempo médio de processamento: 5–10 minutos_ ⏱️`,

  horarios: () =>
    `🕐 *Horários de atendimento*\n\n` +
    `${horario}\n\n` +
    `📍 *Localização:* [link do Google Maps aqui]\n\n` +
    `📞 *Também atendemos presencialmente!*\n\n` +
    `Posso te ajudar com mais alguma coisa? 😊`,

  humano: () =>
    `👋 Claro! Vou chamar um de nossos atendentes.\n\n` +
    `_Por favor, aguarde um momento — em breve alguém estará com você!_ 🙏\n\n` +
    `_Horário de atendimento: ${horario}_`,

  nao_entendeu: () =>
    `Hmm, não entendi muito bem, mas tô aqui pra ajudar! 😊\n\n` +
    `Pode digitar:\n` +
    `• *"cotação"* — ver as taxas de hoje\n` +
    `• *"pix"* — fazer câmbio via PIX\n` +
    `• *"qr"* — receber o QR Code\n` +
    `• *"atendente"* — falar com humano\n` +
    `• *"menu"* — ver todas as opções\n\n` +
    `_Ou é só me contar o que precisa com suas palavras!_ 💬`,

  obrigado: () =>
    `Que ótimo! Fico feliz em ter ajudado. 😊\n\n` +
    `Qualquer coisa é só me chamar. Tenha um excelente dia! ☀️\n\n` +
    `_— Equipe ${nome}_`,

  fora_horario: () =>
    `Olá! 😊 No momento estamos fora do horário de atendimento.\n\n` +
    `🕐 *Funcionamos:* ${horario}\n\n` +
    `Deixe sua mensagem e assim que voltarmos te atendemos com carinho! 🙏\n\n` +
    `_A equipe ${nome} agradece pela compreensão!_ ❤️`,

  erro_generico: () =>
    `Ops, aconteceu algo inesperado aqui do nosso lado. 😅\n\n` +
    `Pode tentar novamente? Se o problema continuar, manda *"atendente"* que te ajudamos na hora! 🙌`,
};
