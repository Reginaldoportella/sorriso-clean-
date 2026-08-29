# Sorriso Clean

Site institucional moderno e responsivo da clínica odontológica Sorriso Clean.

## Tecnologias

- React 19 e TypeScript
- Vite
- Tailwind CSS
- Componentes shadcn/ui e Radix UI
- Phosphor Icons
- Playwright para testes de interface

## Desenvolvimento local

```bash
npm install
npm run dev
```

## Verificações

```bash
npm run lint
npm run build
npx playwright test
```

## Publicação

O projeto está preparado para publicação na Vercel. O arquivo `vercel.json` define
cabeçalhos de segurança para todas as rotas da aplicação.

Antes de publicar, confirme os dados de contato exibidos no site, especialmente
telefone, Instagram e o domínio do e-mail.
