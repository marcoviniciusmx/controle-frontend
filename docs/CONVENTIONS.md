# Convenções — controle-frontend

## Dono deste repositório

Telas e visual: `src/` (pages, layouts, components, hooks, context, lib, CSS),
`public/`, `index.html`, `vite.config.js`.

Lógica, controllers, middlewares, banco e documentação do projeto **não**
entram aqui — vão para `controle-api`. A raiz do workspace não tem Git:
só estes dois repos.

## Conventional Commits

Formato: `tipo(escopo): descrição curta` em português, no imperativo, sem ponto final.

| Tipo | Quando |
|---|---|
| `feat` | Nova tela ou funcionalidade visual |
| `fix` | Correção de bug visual ou comportamental |
| `docs` | Só documentação |
| `refactor` | Mudança interna sem mudar o visual |
| `test` | Adição ou ajuste de testes |
| `chore` | Config, dependências, arquivos de projeto |
| `style` | Formatação, lint, CSS sem mudar layout |
| `perf` | Melhoria de desempenho |

Exemplos:

```
feat(auth): redesign de login e cadastro
fix(landing): corrigir reveal travado no scroll
docs(readme): documentar variáveis VITE_ necessárias
style(landing): ajustar espaçamento da seção de modos
chore(deps): atualizar react-router-dom
```

## Mini-commits em checkpoint

- Um commit por pequena mudança completa e conferida — nunca um commit gigante.
- Checkpoint = quando algo foi adicionado, alterado, deletado ou concluído e já foi conferido (build, abrir a tela).
- Se falhar, corrija e faça um novo commit; não acumule mudanças não testadas.
- Nunca commite `.env`, `node_modules/` ou `dist/` (já no `.gitignore`).
- Antes de commitar, confira `git status` e `git diff --stat`.
- Push ao fim de cada etapa.

## Fluxo

1. Faça a mudança pequena.
2. Confira (build ou abrir a tela).
3. Commit Conventional.
4. Push para `main`.
