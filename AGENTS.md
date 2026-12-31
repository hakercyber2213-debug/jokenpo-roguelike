# Regras do Projeto — Jokenpô Roguelike: A Torre dos Bosses

Estas regras se aplicam permanentemente a todas as conversas e alterações neste repositório.

## 1. Idioma
- Responder sempre em **português do Brasil (PT-BR)**.

## 2. Estrutura, Estilo e Restrições de Código
- O jogo utiliza **Next.js (App Router) + TypeScript + Tailwind CSS**, hospedado no **Google Cloud Run** (região `us-west2`, projeto `lunar-scarab-v3zd3`) com banco de dados e autenticação no **Firebase** (login exclusivo por **Nickname e Senha**, sem login por conta do Google).
- Manter a estrutura modular organizada em `src/` (`src/app/`, `src/components/`, `src/config/`, `src/audio/`, `src/data/`, `src/lib/`, `src/state/`, `src/systems/`, `src/types/`), além de `server.mjs`, `scripts/verify.mjs`, `firestore.rules` e `.github/workflows/ci-and-deploy.yml`.
- Manter formatação limpa e legível para humanos (indentação de 4 espaços, quebras de linha organizadas).
- **Nunca colocar comentários no código do jogo** (`.ts`, `.tsx`, `.js`, `.mjs`, `.css`, `.html` — sem `//`, `/* */`, `{/* */}` ou `<!-- -->`).
- Não alterar funcionalidades ou lógicas existentes do jogo sem solicitação ou aprovação explícita do usuário; caso identifique algo fora do escopo pedido, perguntar antes de modificar.

## 3. Versionamento Automático (`v0.X`)
- A cada alteração no **código do jogo** (`.ts`, `.tsx`, `.js`, `.mjs`, `.css`, `.html`), incrementar o número menor de `GAME_VERSION` em `src/config/version.ts` em **`+1`** (ex.: `v0.8` → `v0.9`, `v0.9` → `v0.10`, `v0.10` → `v0.11`), mantendo o prefixo `v0.` até o usuário solicitar mudança de versão principal.
- Manter a exibição da versão apenas no menu inicial, ao lado do título `ROGUELIKE` (`src/components/MainMenu.tsx`).
- Alterações apenas em arquivos de regras/configuração do agente (como este `AGENTS.md`) não alteram a versão do jogo.

## 4. Testes Obrigatórios, Cloud Run, Commit e Push na `main`
- Antes de qualquer `git commit`, `git push` ou deploy no Cloud Run, validar obrigatoriamente:
  1. `npm run verify` (ausência total de comentários em todos os arquivos de código e integridade da estrutura).
  2. `npm run typecheck` (zero erros de TypeScript).
  3. `npm run build` (build de produção do Next.js sem erros).
  4. Execução local (`npm start`) e teste real no navegador (zero erros de JavaScript/console e verificação das telas e funcionalidades alteradas).
- O usuário autorizou fazer `commit` e `push` diretamente na branch `main` **somente após passar em todos os testes acima**.
- Fazer commits organizados, claros e atômicos, facilitando reverter qualquer alteração pelo histórico do Git (`git revert`) se necessário.
- O workflow `.github/workflows/ci-and-deploy.yml` valida automaticamente `verify`, `typecheck` e `build` em cada push/PR na `main`.

## 5. Documentação Automática no Google Drive (`update vX.X`)
- Sempre que houver uma alteração no código do jogo e nova versão `vX.X` publicada, criar automaticamente um Google Doc chamado **`update vX.X`** (ex.: `update v0.6`) na pasta **"Jokenpo Roguelike"** do Google Drive.
  - **ID da pasta no Google Drive:** `1o3r2_ueeWhDrkdmLEesI-yPDkUqBPglM`
- Conteúdo do documento (em PT-BR):
  - Resumo da versão e data.
  - Lista clara de **o que foi alterado/adicionado/corrigido** e **o motivo de cada mudança**, indicando os arquivos envolvidos.
- Criar o documento usando `gdocs mutate import-md` com `--folder 1o3r2_ueeWhDrkdmLEesI-yPDkUqBPglM --pageless=false --auto-fit-tables` e aplicar formatação limpa e legível (títulos e estilos consistentes).
- Nunca compartilhar documentos publicamente e nunca executar comandos destrutivos no Drive/Docs.
- Caso o plugin do Google Docs/Drive não esteja conectado na sessão, avisar o usuário para conectá-lo e oferecer gerar o documento `update vX.X` logo após a conexão.
