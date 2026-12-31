# Desafio técnico BRAINR: formulários descritos pelo backend

Resposta ao [desafio técnico](ENUNCIADO.html) da BRAINR para Frontend Developer. O projeto original tinha dois ecrãs escritos à mão. Aqui, **o backend descreve cada formulário e o frontend desenha-o**. Um ecrã novo, um campo só para um cliente ou uma ordem diferente passam a ser dados.

![A Ordem de Produção em três clientes: BRAINR, Lusiaves e Campoaves](docs/images/clientes.png)

O código do frontend é o mesmo nos três ecrãs. Só mudam os dados que o backend envia.

## Como correr

É preciso o Node.js 20.19 ou superior.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # testes
npm run build      # verificação de tipos e build de produção
```

Para ver a aplicação em português, abre <http://localhost:5173/?lang=pt>.

## O que experimentar

Na página inicial, escolhe um cliente. Os dados ficam em memória e perdem-se ao recarregar a página.

| Cliente | O que mostra |
| --- | --- |
| **BRAINR** | Os dois ecrãs originais. Grava a mesma ordem duas vezes para ver um conflito. |
| **Lusiaves** | Campos e tema próprios, e um lote seguido da ordem à expedição. Na Expedição, escolhe o lote L-102 e vê os campos a preencherem-se. |
| **Campoaves** | Os mesmos passos, com outros campos e sem o corte. |

A Lusiaves e a Campoaves são só exemplos. As regras foram imaginadas e não representam os requisitos destas empresas.

## Como responde aos requisitos

| Requisito | Resposta | Onde |
| --- | --- | --- |
| 1. Centenas de interfaces semelhantes | Um só componente desenha qualquer formulário | [`FormRenderer.tsx`](src/features/dynamic-form/FormRenderer.tsx) |
| 2. Campos diferentes por cliente | O backend escolhe os campos a partir da sessão | [`forms.ts`](src/mock-server/forms/forms.ts) |
| 3. Alterações sem deploy do frontend | A definição é pedida quando o ecrã abre | [`FormScreen.tsx`](src/features/dynamic-form/FormScreen.tsx) |
| 4. Novos tipos de componentes | Um registo liga cada tipo ao seu componente | [`fieldRegistry.ts`](src/features/dynamic-form/fields/fieldRegistry.ts) |
| 5. Erros de validação e conflitos | Os dois formatos do backend são convertidos num só | [`normalizeErrors.ts`](src/features/dynamic-form/api/normalizeErrors.ts) |

O que ficou por fazer, como a navegação para centenas de ecrãs, está em [Limites](docs/DECISIONS.md#limites).

## Estrutura

```
src/
  app/                página inicial, sessão e navegação
  components/         peças usadas por mais de um ecrã
  features/
    dynamic-form/     desenha, preenche e grava qualquer formulário
    batches/          ecrã dos lotes
  lib/                funções pequenas, sem interface
  mock-server/        backend simulado
```

## Documentação

- [`docs/DECISIONS.md`](docs/DECISIONS.md): as decisões, os limites e o que ficou de fora.
- [`docs/relatorio-tecnico.pdf`](docs/relatorio-tecnico.pdf): a explicação do código, com excertos e resumos em palavras simples. Também em [Word](docs/relatorio-tecnico.docx).
- [`docs/api.md`](docs/api.md): o contrato da API.
- [`CLAUDE.md`](CLAUDE.md): as regras para trabalhar neste projeto. Em `.claude/skills` estão os passos para criar um formulário ou um tipo de campo.
- [`ENUNCIADO.html`](ENUNCIADO.html): o enunciado original do desafio.
