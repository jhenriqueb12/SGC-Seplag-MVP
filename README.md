# SGC — Sistema de Gestão de Contratos

MVP full-stack para gestão de contratos, com frontend React/Vite, API Node.js/Express, PostgreSQL, Prisma e autenticação JWT.

## Stack
- Frontend: React 18, Vite, TypeScript
- API: Node.js, Express, TypeScript, Zod
- Persistência: PostgreSQL 16 + Prisma
- Segurança: JWT + bcrypt
- Containers: Docker Compose

## Executar com Docker
1. Copie `.env.example` para `.env`.
2. Execute:
   ```bash
   docker compose up --build
   ```
3. Acesse frontend em http://localhost:8080 e API em http://localhost:3000/api/health.

Na primeira inicialização, a API aplica as migrations do Prisma e cria o usuário administrador de desenvolvimento.

**Acesso inicial:** `admin@sgc.local` / `Admin@123456`. Altere a senha antes de qualquer uso fora do ambiente local.

## Executar sem Docker
- PostgreSQL deve estar ativo e acessível pela `DATABASE_URL`.
- API: `cd backend && npm install && npx prisma generate && npx prisma migrate dev --name init && npm run seed && npm run dev`
- Frontend: `cd frontend && npm install && npm run dev`

## Endpoints principais
- `GET /api/health`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/contracts`
- `POST /api/contracts`
- `PUT /api/contracts/:id`
- `DELETE /api/contracts/:id`

## Observações
Este repositório entrega uma base integrada de MVP. Regras de negócio, campos obrigatórios, perfis e segregação por setor devem ser validados com o TAP e com a SEPLAG antes de homologação. Não utilize dados reais neste ambiente de demonstração.
