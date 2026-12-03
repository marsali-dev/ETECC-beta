# ETECC Telecom — site de parcerias

## Executar o site

Requisitos: Node.js 18 ou superior e npm.

```sh
npm install
npm start
```

Abra o endereço exibido no terminal. O comando `npm start` compila o Tailwind localmente antes de iniciar o servidor; se a porta 3000 estiver ocupada, o servidor tenta automaticamente as próximas portas livres. A página, o CSS, o JavaScript, o QR Code e a API são servidos pelo próprio Express; não é necessário instalar PHP, Python ou Java para executar o site.

O formulário de parceria envia os dados para `POST /api/parcerias`. Nesta versão, os registros ficam somente na memória do processo e são perdidos quando o servidor é encerrado. Antes de publicar, conecte o endpoint a um banco de dados e ao fluxo de atendimento comercial, e configure HTTPS e controles de privacidade para os dados pessoais recebidos.

## Publicar para acesso público

O GitHub pode guardar o código, mas o GitHub Pages não executa o servidor Express nem a API usada pelo formulário. Para publicar o site completo, hospede o código em um repositório GitHub e use um serviço Node, como o Render:

1. Crie um repositório no GitHub e envie os arquivos deste projeto. O arquivo `.gitignore` evita enviar `node_modules`.
2. No Render, escolha **New → Blueprint**, conecte o repositório e confirme a configuração de `render.yaml`.
3. Aguarde o deploy. O endereço público aparecerá no painel do Render; a rota `/api/health` permite verificar se o servidor está ativo.

O serviço configurado usa o plano gratuito do Render, que pode suspender a aplicação após períodos sem acesso. Importante: os envios de formulários ainda ficam somente na memória e podem ser perdidos quando o servidor reiniciar ou for atualizado. Antes de coletar propostas reais, conecte armazenamento persistente e defina como a equipe receberá esses dados pessoais.

## Serviços auxiliares opcionais

Estes exemplos independentes não são necessários para iniciar o site:

| Arquivo | Linguagem | Função | Como rodar |
|---|---|---|---|
| `server.js` | Node/Express | API de propostas de parceria, leads, links e comissões | `npm start` (porta 3000) |
| `cnpj_lookup.php` | PHP | Proxy de consulta de CNPJ (BrasilAPI) com cache em arquivo | `php -S localhost:8000` |
| `recommendation_engine.py` | Python | Motor de recomendação de planos (regras do diagnóstico) | `pip install -r requirements.txt` — expor via FastAPI conforme comentário no arquivo |
| `CommissionService.java` | Java | Cálculo de comissões dos parceiros (15% do 1º contrato, só quando instalado) | `javac CommissionService.java && java com.etecc.parceiros.CommissionService` |

Em produção, os serviços devem ficar atrás de um único domínio com HTTPS, persistência de dados e autenticação apropriada para áreas restritas.
