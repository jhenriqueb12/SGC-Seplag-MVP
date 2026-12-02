# Arquitetura do MVP

- **frontend**: aplicação web React + TypeScript servida pelo Nginx.
- **api**: API REST Node.js + Express + TypeScript.
- **db**: PostgreSQL 16 persistido em volume Docker.
- **Prisma**: ORM para acesso e evolução do schema.

O navegador acessa a API pela URL configurada em `VITE_API_URL`. Dentro da rede Docker, a API conecta ao banco pelo hostname `db`. Não use `localhost` como hostname do banco dentro do container da API.
