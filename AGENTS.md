# Regras do Projeto — Jokenpô Roguelike: A Torre dos Bosses

Estas regras se aplicam permanentemente a todas as conversas e alterações neste repositório.

## 1. Idioma
- Responder sempre em **português do Brasil (PT-BR)**.

## 2. Estrutura, Estilo e Restrições de Código
- Manter o arquivo `index.html` na raiz da branch `main` para não quebrar o GitHub Pages.
- Manter a estrutura modular em pastas (`css/`, `js/config/`, `js/audio/`, `js/data/`, `js/state/`, `js/systems/`, `js/ui/`, `js/main.js`), preservando a ordem de carregamento dos `<script>` no `index.html` e a compatibilidade com handlers `onclick` inline.
- Manter formatação limpa e legível para humanos (indentação de 4 espaços, quebras de linha organizadas).
- **Nunca colocar comentários no código do jogo** (`.html`, `.css`, `.js` — sem `//`, `/* */` ou `<!-- -->`).
- Não alterar funcionalidades ou lógicas existentes do jogo sem solicitação ou aprovação explícita do usuário; caso identifique algo fora do escopo pedido, perguntar antes de modificar.

## 3. Versionamento Automático (`+0.1`)
- A cada alteração no **código do jogo** (`.html`, `.css`, `.js`), incrementar `GAME_VERSION` em `js/config/tailwind-config.js` em **`+0.1`** com uma casa decimal (ex.: `v0.3` → `v0.4`, `v0.9` → `v1.0`).
- Manter a exibição da versão apenas no menu inicial, no canto inferior esquerdo, na mesma linha e tamanho do botão de resetar progresso (`js/ui/menu-and-shops-ui.js`).
- Alterações apenas em arquivos de regras/configuração do agente (como este `AGENTS.md`) não alteram a versão do jogo.

## 4. Testes Obrigatórios, Commit e Push na `main`
- Antes de qualquer `git commit` e `git push`, validar obrigatoriamente:
  1. Ausência de erros de sintaxe e ausência total de comentários em todos os arquivos `.html`, `.css` e `.js`.
  2. Existência e integridade de todos os arquivos referenciados em `index.html`.
  3. Execução do jogo em servidor local e teste real no navegador (zero erros de JavaScript/console e verificação das funcionalidades alteradas e do fluxo principal).
- O usuário autorizou fazer `commit` e `push` diretamente na branch `main` **somente após passar em todos os testes acima**.
- Fazer commits organizados, claros e atômicos, facilitando reverter qualquer alteração pelo histórico do Git (`git revert`) se necessário.

## 5. Documentação Automática no Google Drive (`update vX.X`)
- Sempre que houver uma alteração no código do jogo e nova versão `vX.X` publicada, criar automaticamente um Google Doc chamado **`update vX.X`** (ex.: `update v0.4`) na pasta **"Jokenpo Roguelike"** do Google Drive.
  - **ID da pasta no Google Drive:** `1o3r2_ueeWhDrkdmLEesI-yPDkUqBPglM`
- Conteúdo do documento (em PT-BR):
  - Resumo da versão e data.
  - Lista clara de **o que foi alterado/adicionado/corrigido** e **o motivo de cada mudança**, indicando os arquivos envolvidos.
- Criar o documento usando `gdocs mutate import-md` com `--folder 1o3r2_ueeWhDrkdmLEesI-yPDkUqBPglM --pageless=false --auto-fit-tables` e aplicar formatação limpa e legível (títulos e estilos consistentes).
- Nunca compartilhar documentos publicamente e nunca executar comandos destrutivos no Drive/Docs.
- Caso o plugin do Google Docs/Drive não esteja conectado na sessão, avisar o usuário para conectá-lo e oferecer gerar o documento `update vX.X` logo após a conexão.
