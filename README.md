# Finanças da Casa (webapp-financas)

App de finanças pessoais do casal, feito com [Next.js](https://nextjs.org) (App Router + TypeScript) e [Tailwind CSS](https://tailwindcss.com).

## Pré-requisitos

- **Node.js 22+** (tem um `.nvmrc` na raiz; com nvm é só rodar `nvm use`)
- npm (já vem com o Node)
- Recomendado: VS Code com as extensões sugeridas (ESLint e Tailwind CSS IntelliSense), que ele oferece ao abrir a pasta

## Primeiros passos

```bash
git clone https://github.com/nataliamja/webapp-financas.git
cd webapp-financas
npm install
cp .env.example .env.local   # preencha com a URL e a chave "publishable" do Supabase
npm run dev
```

Abra http://localhost:3000.

## Scripts

| Comando             | O que faz                                  |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Servidor de desenvolvimento com hot reload |
| `npm run build`     | Build de produção                          |
| `npm start`         | Roda o build de produção                   |
| `npm run lint`      | ESLint                                     |
| `npm run typecheck` | Checagem de tipos do TypeScript            |

## Estrutura

```
src/app/          páginas e layouts (App Router)
src/app/globals.css  Tailwind e variáveis de tema
public/           arquivos estáticos
```

## Fluxo de trabalho a dois

- Cada um trabalha num branch próprio (`feat/nome-da-coisa`) e abre um Pull Request para a `main`.
- Antes de abrir o PR: `npm run lint && npm run typecheck`.
