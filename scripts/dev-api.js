'use strict';

/**
 * Servidor local que executa a função api/triagem.js durante o desenvolvimento.
 * O `ng serve` encaminha as chamadas /api/* para cá (veja proxy.conf.json).
 *
 * Uso: npm run api   (em um terminal separado do `npm start`)
 * Lê as chaves de .env.local (veja .env.example). Requer Node 20.12 ou superior.
 */

const http = require('node:http');
const path = require('node:path');

try {
  process.loadEnvFile(path.join(__dirname, '..', '.env.local'));
} catch {
  console.warn('Aviso: .env.local não encontrado. Copie .env.example para .env.local e preencha as chaves.');
}

const handler = require('../api/triagem.js');
const PORTA = 3000;

http
  .createServer((req, res) => {
    if (!req.url.startsWith('/api/triagem')) {
      res.statusCode = 404;
      return res.end();
    }

    let bruto = '';
    req.on('data', (parte) => {
      bruto += parte;
      if (bruto.length > 50_000) req.destroy();
    });

    req.on('end', async () => {
      try {
        req.body = bruto ? JSON.parse(bruto) : {};
      } catch {
        req.body = {};
      }
      res.status = (codigo) => {
        res.statusCode = codigo;
        return res;
      };
      res.json = (objeto) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify(objeto));
      };
      await handler(req, res);
    });
  })
  .listen(PORTA, () => console.log(`API local de triagem em http://localhost:${PORTA}/api/triagem`));
