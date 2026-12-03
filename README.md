# Organização Financeira

Aplicação web responsiva/PWA-ready para organização financeira pessoal. A planilha `central_financeira_pessoal_v4_painel_corrigido.xlsx` é a referência funcional; o app não depende do Excel em execução.

## Stack

- React + TypeScript + Vite
- Appwrite Cloud: Account + TablesDB
- Recharts
- Lucide React

O Appwrite recomenda o Web SDK para aplicações web e o `TablesDB` para dados estruturados com colunas, índices, relacionamentos e permissões. citeturn688048search1turn688048search4

## Funcionalidades

- cadastro, login e sessão
- recuperação de senha
- lançamentos
- compras parceladas
- cartões
- investimentos e projeções
- metas
- despesas recorrentes
- configurações salariais
- dashboard mensal
- dados vinculados ao usuário
- persistência no Appwrite
- arquitetura preparada para múltiplos usuários

## Instalação

```bash
npm install
cp .env.example .env
npm run dev
```

## Variáveis de ambiente

Preencha `.env` com o endpoint, project ID, database ID e table IDs criados no Appwrite.

Não coloque API keys de servidor no frontend. O navegador usa o Account API e as permissões da sessão do usuário. O Appwrite informa que o Account API é o caminho indicado para autenticação em aplicações cliente. citeturn688048search5

## Segurança

Cada linha de dados deve possuir `userId` e permissões de leitura/alteração/exclusão para `Role.user(<USER_ID>)`. Para isolamento por linha, ative Row Security e aplique permissões por usuário. citeturn688048search0turn688048search13

## Build

```bash
npm run typecheck
npm run build
npm run preview
```

## Deploy

Pode ser publicado em qualquer host estático compatível com Vite ou no Appwrite Sites. Em produção, adicione o domínio do site como plataforma Web no Appwrite para evitar problemas de CORS. citeturn688048search1

## Estrutura

```text
src/
  components/
  domain/
  lib/
  pages/
  services/
  App.tsx
  main.tsx
  styles.css
appwrite/
  schema.md
docs/
  architecture.md
  business-rules.md
  spreadsheet-to-app.md
```

## Próximas evoluções

- PWA offline + sincronização
- realtime
- exportação CSV/XLSX
- importação da planilha
- recorrências que geram lançamentos automaticamente
- cálculo de fechamento/vencimento de cartão por ciclo
- impostos de investimentos por produto
- testes automatizados
- Appwrite Functions para rotinas server-side
