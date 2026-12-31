# Contrato da API

O backend é simulado em `src/mock-server` e responde a pedidos `fetch` para caminhos que começam por `/api/`, com uma latência de ~400 ms. Os dados ficam em memória e perdem-se quando a página é recarregada.

Todas as datas usam o formato `YYYY-MM-DD`. "Hoje" é a data local do browser.

> **Nota:** os dois endpoints de negócio foram desenvolvidos por equipas diferentes em alturas diferentes, por isso **os formatos de erro não são iguais**. É uma inconsistência conhecida do backend e não está prevista a sua correção.

---

## Sessão

O cliente vem **sempre da sessão**, e nunca do endereço ou do corpo do pedido. Sem sessão, todos os endpoints respondem **401**, exceto `GET /api/clients` e os de `/api/session`. Gravar num formulário que o cliente não tem dá **403**. Cada cliente tem os seus próprios dados.

A sessão é simulada: num sistema real, seria um cookie que a página não conseguia ler nem alterar, e haveria palavra-passe.

| Endpoint | O que faz |
| --- | --- |
| `GET /api/clients` | Lista dos clientes, para a página inicial |
| `POST /api/session` com `{ "clientId": "lusiaves" }` | Inicia a sessão. **404** se o cliente não existir |
| `GET /api/session` | O cliente com sessão, ou **401** |
| `DELETE /api/session` | Termina a sessão. **204** |

Um cliente:
```json
{
  "id": "lusiaves",
  "customerName": "Lusiaves",
  "description": "Own fields and theme, and a batch followed from order to dispatch.",
  "logoUrl": "/lusiaves/lusiaves-logo.svg",
  "iconUrl": "/lusiaves/lusiaves-icon.svg",
  "cssVariables": { "--primary-main": "#c8140c" },
  "hasBatches": true
}
```

- `cssVariables`: variáveis CSS de `src/styles.css` a substituir.
- `hasBatches`: se o cliente segue lotes, e por isso tem `GET /api/batches`.

---

## Língua

Todos os endpoints de formulários, incluindo os `POST`, aceitam `lang` (opcional) na query: `en`, por defeito, ou `pt`. O backend responde com os títulos, as labels, as opções e os erros nessa língua. Um texto sem tradução vem em inglês. Os valores, como `APPROVED`, nunca são traduzidos.

---

## `GET /api/products`

Lista de produtos.

**200**
```json
[
  { "code": "PRD-A", "name": "Product A" },
  { "code": "PRD-B", "name": "Product B" },
  { "code": "PRD-C", "name": "Product C" }
]
```

---

## `GET /api/forms`

Lista dos formulários disponíveis, pela ordem do trabalho. É usada na navegação.

Só vêm os formulários do cliente que tem sessão.

**200**
```json
[
  { "id": "production-order", "title": "Production Order" },
  { "id": "quality-inspection", "title": "Quality Inspection" }
]
```

---

## `GET /api/forms/<id>`

Definição de um formulário. O frontend usa-a para desenhar o ecrã.

O backend acrescenta os campos que só o cliente com sessão usa.

**200**
```json
{
  "schemaVersion": 1,
  "id": "production-order",
  "title": "Production Order",
  "endpoint": "/api/production-orders",
  "fields": [
    {
      "name": "productCode",
      "type": "select",
      "label": "Product",
      "required": true,
      "defaultValue": "PRD-A",
      "optionsSource": { "url": "/api/products", "valueKey": "code", "labelKey": "name" }
    },
    { "name": "quantity", "type": "number", "label": "Quantity", "required": true, "defaultValue": "100", "min": 1, "max": 5000, "size": "small" },
    { "name": "productionDate", "type": "date", "label": "Production date", "required": true, "defaultValue": "today", "size": "small" }
  ]
}
```

**Formulário**
- `schemaVersion`: versão do formato desta definição.
- `endpoint`: para onde o formulário é enviado, por `POST`.
- `fields`: os campos, pela ordem em que aparecem no ecrã.

**Campos**
- `name`: nome da propriedade no pedido. É também o nome que o backend usa nos erros por campo.
- `type`: `text`, `number`, `date`, `checkbox`, `select` ou `search-select` (um `select` com pesquisa).
- As datas são sempre `yyyy-mm-dd` nos pedidos e nas respostas. O frontend mostra-as como `dd/mm/yyyy`. Um `checkbox` é enviado como `true` ou `false`.
- `label`: texto mostrado ao utilizador.
- `required`: se o campo é obrigatório.
- `defaultValue` (opcional): valor inicial, sempre em texto. Num campo `date`, `today` significa a data local do browser.
- `section` (opcional): título do grupo a que o campo pertence. Os campos seguidos com a mesma secção aparecem juntos.
- `min` e `max` (opcionais, só em `number`): limites que o frontend verifica antes de enviar. O endpoint volta a verificá-los.
- `size` (opcional): `small` para um campo de valor curto, que pode partilhar a linha com outro, ou `full`, por defeito. É o frontend que decide como o mostra. Nunca se enviam pixels, colunas ou cores.
- `options` (opcional): opções fixas de um `select` ou `search-select`, no formato `{ "value", "label" }`.
- `fills` (opcional, em cada opção): valores para outros campos, quando essa opção é escolhida. Também pode vir nos itens de `optionsSource`.
- `optionsSource` (opcional): opções de um `select` ou `search-select` que vêm de outro endpoint. `url` é o endereço, `valueKey` a propriedade com o valor a enviar e `labelKey` a propriedade com o texto a mostrar.

**404**: não existe um formulário com esse `id`, ou o cliente não o tem.

---

## `POST /api/production-orders`

Cria uma ordem de produção.

Os campos que o endpoint não conhece, como os que só um cliente usa, são guardados em `customFields`. Destes, o backend só valida o `batchNumber`.

**Pedido**
```json
{ "productCode": "PRD-A", "quantity": 100, "productionDate": "2026-12-11" }
```

**Regras**
- `productCode` tem de existir.
- `quantity` é um número inteiro positivo, no máximo 5000 (capacidade da fábrica).
- `productionDate` não pode ser anterior a hoje.
- Só pode existir uma ordem por produto e por data.

**201 Created**
```json
{ "id": "PO-00001", "productCode": "PRD-A", "quantity": 100, "productionDate": "2026-12-11", "createdAt": "2026-12-11T09:30:00.000Z", "customFields": {} }
```

**422 Unprocessable Entity**: erros de validação
```json
{
  "errors": [
    { "field": "quantity", "code": "MAX_CAPACITY", "message": "Quantity exceeds the plant capacity (5000)." },
    { "field": "productionDate", "code": "DATE_IN_PAST", "message": "Production date cannot be in the past." }
  ]
}
```

**409 Conflict**: já existe uma ordem para o produto nessa data
```json
{
  "errors": [
    { "field": null, "code": "DUPLICATE_ORDER", "message": "Production order PO-00001 already exists for this product on 2026-12-11." }
  ]
}
```

Códigos de erro possíveis: `UNKNOWN_PRODUCT`, `INVALID_QUANTITY`, `MAX_CAPACITY`, `INVALID_DATE`, `DATE_IN_PAST`, `DUPLICATE_BATCH`, `DUPLICATE_ORDER`.

---

## `POST /api/quality-inspections`

Regista uma inspeção de qualidade.

Os campos que o endpoint não conhece, como os que só um cliente usa, são guardados em `customFields`. Destes, o backend só valida o `batchNumber`.

**Pedido**
```json
{ "productCode": "PRD-B", "result": "APPROVED", "inspectionDate": "2026-12-11" }
```

**Regras**
- `productCode` tem de existir.
- `result` é `APPROVED` ou `REJECTED`.
- `inspectionDate` não pode ser posterior a hoje.
- Só pode existir uma inspeção por produto e por data.

**201 Created**
```json
{ "id": "QI-00001", "productCode": "PRD-B", "result": "APPROVED", "inspectionDate": "2026-12-11", "createdAt": "2026-12-11T09:30:00.000Z", "customFields": {} }
```

**400 Bad Request**: erros de validação
```json
{
  "message": "Validation failed",
  "fieldErrors": { "inspectionDate": "Inspection date cannot be in the future." }
}
```

**409 Conflict**: já existe uma inspeção para o produto nessa data
```json
{ "message": "Product PRD-B already has an inspection (APPROVED) registered on 2026-12-11." }
```

---

## Fluxo de um lote

O `batchNumber` liga quatro passos. O backend recusa um passo fora de ordem:

| Passo | Endpoint | Só é aceite se |
| --- | --- | --- |
| 1. Ordem de produção | `POST /api/production-orders` | O lote ainda não existir |
| 2. Receção de aves vivas | `POST /api/bird-receptions` | O lote tiver uma ordem |
| 3. Inspeção de qualidade | `POST /api/quality-inspections` | O lote tiver sido recebido |
| 4. Expedição | `POST /api/dispatches` | O lote tiver uma inspeção aprovada |

O peso de entrada é `birdCount` × `averageWeight`. Um lote pode sair em várias expedições, mas a soma dos `netWeight` não pode passar o peso de entrada.

Ao gravar uma receção ou uma expedição, a resposta traz também `message`, com o peso que entrou e o que já saiu. O frontend mostra-a. Nos outros endpoints não vem.

Nos passos 1 e 3, a regra só se aplica quando o pedido traz um `batchNumber`.

---

## `GET /api/batches`

O estado de cada lote do cliente, do mais recente para o mais antigo. **403** se o cliente não seguir lotes.

**200**
```json
{
  "stages": [{ "id": "DISPATCHED", "label": "Dispatched", "progress": 4, "count": 1 }],
  "batches": [
    {
      "batchNumber": "L-101",
      "stageId": "DISPATCHED",
      "receivedWeight": 10000,
      "dispatchedWeight": 7200,
      "steps": [{ "id": "PO-00001", "label": "Ordered", "createdAt": "2026-01-05T07:00:00.000Z", "detail": "" }]
    }
  ]
}
```

- `stages`: todas as etapas, com o número de lotes em cada uma: `ORDERED`, `RECEIVED`, `REJECTED`, `APPROVED` e `DISPATCHED`.
- `steps`: tudo o que aconteceu ao lote, por ordem. `detail` é o peso ou o resultado.
- `progress`: de 1 a 4. Os pesos são em quilos.

---

## `GET /api/batch-options`

Os lotes que estão prontos para um passo, para os campos `search-select`.

**Query**
- `step`: `reception`, `cutting`, `inspection` ou `dispatch`. **400** se for outro.

**200**
```json
[
  {
    "batchNumber": "L-102",
    "label": "L-102 (6600 kg)",
    "fills": {
      "productCode": "PRD-A",
      "birdType": "FREE_RANGE",
      "customerName": "Example Market",
      "inputWeight": "6600",
      "netWeight": "6600"
    }
  }
]
```

`fills` traz o que já se sabe do lote, pelo nome do campo e sempre em texto. O frontend preenche os campos que o formulário tiver, e o utilizador pode mudá-los. `birdType` vem vazio quando a ordem do lote não o tem, para não ficar o de outro lote.

O peso é o que ainda está na fábrica. É só uma ajuda: cada passo volta a verificar o lote ao gravar.

---

## `POST /api/bird-receptions`

Regista a chegada de um lote de aves vivas.

**Pedido**
```json
{
  "batchNumber": "L-001",
  "truckPlate": "AA-00-BB",
  "originFarm": "FARM-01",
  "birdType": "ORGANIC",
  "birdCount": 5000,
  "averageWeight": 2.4,
  "arrivalDate": "2026-12-11",
  "areDocumentsChecked": true
}
```

Opcional: `deadOnArrival`, um número inteiro até `birdCount`. É guardado, mas não muda o peso de entrada.

**201 Created**: `id`, `batchNumber`, `createdAt` e o pedido em `data`.

**422** e **409**: no formato de `POST /api/production-orders`. Códigos: `UNKNOWN_BATCH`, `REQUIRED`, `BIRD_TYPE_MISMATCH` (não é o tipo de ave da ordem), `INVALID_QUANTITY`, `INVALID_WEIGHT`, `INVALID_DATE`, `DOCUMENTS_NOT_CHECKED`, `DUPLICATE_RECEPTION`.

---

## `POST /api/cuttings`

Regista o peso de cada parte no corte de um lote, em quilos. Só existe para a Lusiaves, e não é obrigatório para expedir.

**Pedido**
```json
{
  "batchNumber": "L-001",
  "shift": "NIGHT",
  "inputWeight": 1000,
  "breastWeight": 300,
  "thighWeight": 250,
  "wingWeight": 100,
  "filletWeight": 50
}
```

**201 Created**: `id`, `batchNumber`, `createdAt`, o pedido em `data`, e `message` com o rendimento.

**422** e **409**: no formato de `POST /api/production-orders`. Códigos: `BATCH_NOT_RECEIVED`, `REQUIRED`, `INVALID_WEIGHT`, `YIELD_TOO_HIGH` (as partes pesam mais do que entrou).

---

## `POST /api/dispatches`

Regista a saída de um lote.

**Pedido**
```json
{
  "batchNumber": "L-001",
  "customerName": "Example Market",
  "truckPlate": "CC-11-DD",
  "palletCount": 4,
  "netWeight": 8000,
  "dispatchDate": "2026-12-11"
}
```

Opcionais: `sealNumber` e `transportTemperature`. São guardados sem validação.

**201 Created**: `id`, `batchNumber`, `createdAt` e o pedido em `data`.

**422** e **409**: no formato de `POST /api/production-orders`. Códigos: `REQUIRED`, `INVALID_QUANTITY`, `INVALID_DATE`, `INVALID_WEIGHT`, `BATCH_NOT_APPROVED`, `WEIGHT_TOO_HIGH`.

---

## Outras respostas

- **404** `{ "message": "No route for <METHOD> <path>" }` quando o endpoint não existe.
- **500** `{ "message": "Internal server error" }` quando um handler falha.
