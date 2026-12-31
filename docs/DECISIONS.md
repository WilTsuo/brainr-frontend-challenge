# Decisões

## A ideia

Em vez de escrever cada ecrã à mão, o backend descreve o formulário e o frontend desenha-o. Um ecrã novo passa a ser dados, e não um componente.

```
GET /api/forms/<id>  →  Zod verifica  →  registo escolhe o componente de cada campo  →  POST para o endpoint da definição
```

| Requisito | Resposta |
| --- | --- |
| 1. Centenas de ecrãs semelhantes | Um só `FormRenderer`. A lista de ecrãs também vem do backend. |
| 2. Campos diferentes por cliente | O backend escolhe os ecrãs, os campos e o tema. O frontend não conhece nenhum cliente. |
| 3. Alterações sem deploy do frontend | A definição é pedida sempre que o ecrã abre. Num ecrã já visitado, a versão nova aparece na abertura seguinte. |
| 4. Novos tipos de componentes | Schema, componente e registo. O TypeScript falha se faltar o registo. |
| 5. Erros e conflitos | `normalizeErrors` traduz os dois formatos do backend para um só. |

## Decisões principais

**O backend descreve, o frontend desenha.** A definição diz o que um campo é (`section`, `size: small`), e nunca pixels ou colunas. Assim, o mesmo formulário adapta-se ao telemóvel. A exceção é o tema de cada cliente, que são cores e alguns tamanhos em variáveis CSS.

**Um campo desconhecido não estraga o ecrã.** Se o backend enviar um tipo que esta versão não conhece, o resto continua a funcionar. Só bloqueio a gravação se esse campo for obrigatório.

**As regras de negócio ficam no backend.** No frontend só verifico os obrigatórios, o formato da data e os limites dos números, que vêm na definição (`min` e `max`). Assim, a pessoa é avisada antes de gravar, e a regra continua escrita num só sítio. O resto depende de dados que só o backend tem.

**Erros junto do problema.** O erro de um campo aparece ao lado dele. O erro geral, como um conflito, abre num modal. Se o erro for de um campo que não está no ecrã, passa para o erro geral, porque de outra forma ninguém o via.

**Um ecrã já visitado abre logo.** A definição fica em memória, e uma versão nova é pedida em segundo plano para a abertura seguinte. O formulário nunca muda enquanto alguém o preenche, exceto as opções das listas, que são dados. A cache desaparece ao sair da sessão, para não passar de um cliente para outro.

**Escolher um lote preenche o que já se sabe.** Cada opção pode trazer valores para outros campos (`fills`). O frontend preenche os que o formulário tiver, sem saber o que é um lote.

**Zod só na fronteira.** Verifica o que vem da rede, onde o TypeScript não chega. Custou cerca de 29 kB (gzip).

**`useReducer`, sem biblioteca de formulários.** O estado é pequeno, e as regras testam-se sem desenhar o ecrã. Mudava para React Hook Form com listas dentro do formulário ou validação enquanto se escreve.

**Sass só para os estilos.** Evita repetir regras, como o contorno do foco. Não vai para o browser, porque é convertido em CSS no build.

**Traduções sem biblioteca.** O frontend só tem cerca de 30 textos seus, porque o resto já vem traduzido do backend. Com plurais, ou com a troca de língua sem recarregar, usava o i18next.

## Porque fui além dos dois ecrãs

Os dois ecrãs originais são muito parecidos, e por isso não chegavam para provar a ideia. Quis testá-la com formulários diferentes: com secções, listas com pesquisa, regras entre formulários e campos só de um cliente. Segui um lote da ordem à expedição porque liga todos esses casos.

O ecrã dos lotes é um componente normal, e não um formulário descrito pelo backend. Mostra o limite da ideia: um ecrã com uma forma própria deve ser escrito à mão.

## Limites

- O login é simulado e não tem palavra-passe, porque o backend corre no browser. O que mostra é que o cliente vem da sessão, e que o backend o verifica em cada pedido.
- A língua vem do endereço (`?lang=pt`). Num sistema real, vinha das preferências do utilizador.
- O backend simulado guarda os campos extra de cada cliente, mas só valida alguns. O certo era validar com a mesma definição que gera o formulário.
- Um campo pode preencher outros, mas não os pode mostrar ou esconder. Também não há listas dentro de um formulário.
- Separadores não servem para centenas de ecrãs. Em ecrãs estreitos já há uma lista, mas o certo era um menu com pesquisa.
- A Lusiaves e a Campoaves são exemplos. As ideias para os campos vieram de fontes públicas, e as regras foram imaginadas por mim.

## O que ficou de fora

- Tabelas e listagens descritas pelo backend, como os formulários.
- Storybook para os campos, que são isolados e só recebem props.

## Uso de IA

Usei o Claude para discutir opções, rever o código e escrever uma boa parte dele. Em `.claude/skills` estão duas skills, uma para criar um formulário completo a partir da lista de campos e outra para criar um tipo de campo novo. O `CLAUDE.md` tem as regras do projeto.
