/**
 * ETECC — API principal (Node/Express)
 * Orquestra: leads do onboarding, geração de links de parceiro, e consulta de CNPJ (via serviço PHP/BrasilAPI).
 */
const express = require('express');
const crypto = require('crypto');
const path = require('path');
const app = express();
app.use(express.json());

const db = { parcerias: [], leads: [], links: [], referrals: [] }; // trocar por Postgres em produção

app.get('/', (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/style.css', (_req, res) => res.sendFile(path.join(__dirname, 'site.css')));
app.get('/app.js', (_req, res) => res.sendFile(path.join(__dirname, 'app.js')));
app.get('/vendor/qrcode.min.js', (_req, res) => res.sendFile(path.join(__dirname, 'node_modules', 'qrcodejs', 'qrcode.min.js')));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/api/parcerias', (req, res) => {
  const { empresa, cnpj, contato, email, whatsapp, tipo, mensagem } = req.body;
  if (!empresa || !cnpj || !contato || !email || !whatsapp || !tipo) {
    return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios' });
  }

  const parceria = {
    id: crypto.randomUUID(), empresa, cnpj, contato, email, whatsapp, tipo,
    mensagem: mensagem || '', criadoEm: new Date().toISOString()
  };
  db.parcerias.push(parceria);
  console.log(`Interesse em parceria recebido: ${empresa} (${parceria.id})`);
  res.status(201).json({ id: parceria.id, mensagem: 'Interesse registrado com sucesso' });
});

app.post('/api/leads', (req, res) => {
  const { cnpj, razaoSocial, nome, whatsapp, planoDesejado } = req.body;
  if (!cnpj || !nome || !whatsapp) {
    return res.status(400).json({ erro: 'cnpj, nome e whatsapp são obrigatórios' });
  }
  const lead = { id: crypto.randomUUID(), cnpj, razaoSocial, nome, whatsapp, planoDesejado, criadoEm: new Date() };
  db.leads.push(lead);
  // dispararia aqui: notificação ao time comercial (WhatsApp Business API / e-mail)
  res.status(201).json(lead);
});

app.post('/api/parceiros/:id/links', (req, res) => {
  const { id } = req.params;
  const { campanha } = req.body;
  const slug = `${id}-${(campanha || 'geral').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${crypto.randomBytes(2).toString('hex')}`;
  const link = { slug, parceiroId: id, url: `https://eteccnet.com.br/p/${slug}`, cliques: 0, criadoEm: new Date() };
  db.links.push(link);
  res.status(201).json(link);
});

app.get('/api/parceiros/:id/comissoes', (req, res) => {
  const { id } = req.params;
  const referrals = db.referrals.filter(r => r.parceiroId === id);
  const saldo = referrals.filter(r => r.status === 'INSTALADO')
    .reduce((acc, r) => acc + r.valorContrato * 0.15, 0);
  res.json({ referrals, saldo: saldo.toFixed(2) });
});

const PLANOS_MOVEL = [
  { giga: 1, preco: 29.90, whatsappLivre: false },
  { giga: 3, preco: 34.90, whatsappLivre: true },
  { giga: 5, preco: 39.90, whatsappLivre: true },
];
app.get('/api/planos/movel', (_req, res) => res.json(PLANOS_MOVEL));

function startServer(port, remainingAttempts = 10) {
  const server = app.listen(port, '0.0.0.0', () => {
    const address = server.address();
    const activePort = typeof address === 'object' && address ? address.port : port;
    console.log(`ETECC Telecom disponível em http://localhost:${activePort}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE' && !process.env.PORT && remainingAttempts > 0) {
      console.warn(`Porta ${port} ocupada; tentando a próxima porta livre.`);
      startServer(port + 1, remainingAttempts - 1);
      return;
    }
    throw error;
  });
}

startServer(Number(process.env.PORT) || 3000);
