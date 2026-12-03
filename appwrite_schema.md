# Appwrite — estrutura proposta

A documentação atual do Appwrite usa Databases/TablesDB com database → table → row, colunas tipadas, índices, relacionamentos e permissões. citeturn688048search3turn688048search4

## Database

`finance`

## Tabelas

### user_settings

| coluna | tipo | obrigatório | padrão | finalidade |
|---|---|---:|---|---|
| userId | string 36 | sim | — | proprietário |
| salaryGross | double | sim | 0 | salário bruto |
| inssPct | double | sim | 0.09 | INSS |
| payrollOtherDiscounts | double | sim | 0 | descontos |
| firstPaymentPct | double | sim | 0.4 | 1º pagamento |
| firstPaymentDay | integer | sim | 20 | dia |
| secondPaymentBusinessDays | integer | sim | 5 | prazo |
| otherMonthlyIncome | double | sim | 0 | outras entradas |
| variableBudget | double | sim | 0 | orçamento |
| cdiAnnualPct | double | sim | 0.15 | CDI estimado |
| currency | string 3 | sim | BRL | moeda |

Índice: `userId_idx` em `userId`.

### accounts

| coluna | tipo | obrigatório | finalidade |
|---|---|---:|---|
| userId | string 36 | sim | proprietário |
| name | string 100 | sim | conta |
| institution | string 100 | não | instituição |
| type | string 30 | sim | conta/carteira |
| active | boolean | sim | status |

### cards

| coluna | tipo | obrigatório | finalidade |
|---|---|---:|---|
| userId | string 36 | sim | proprietário |
| name | string 100 | sim | cartão |
| limit | double | sim | limite |
| closingDay | integer | sim | fechamento |
| dueDay | integer | sim | vencimento |

Índice: `userId_idx`.

### categories

| coluna | tipo | obrigatório | finalidade |
|---|---|---:|---|
| userId | string 36 | sim | proprietário |
| name | string 60 | sim | categoria |
| subcategories | string | não | lista serializada/JSON |

Índice: `userId_idx`.

### transactions

| coluna | tipo | obrigatório | finalidade |
|---|---|---:|---|
| userId | string 36 | sim | proprietário |
| date | datetime | sim | data |
| description | string 180 | sim | descrição |
| category | string 60 | sim | categoria |
| subcategory | string 60 | não | subcategoria |
| amount | double | sim | valor total |
| paymentMethod | string 40 | sim | forma |
| cardId | string 36 | não | cartão |
| type | string 30 | sim | tipo |
| currentInstallment | integer | não | parcela atual |
| totalInstallments | integer | sim | total |
| firstInstallmentDate | datetime | não | início |
| notes | string 500 | não | observação |
| accountId | string 36 | não | conta |

Índices recomendados:
- `userId_idx`
- `user_date_idx` em `userId,date`
- `user_type_date_idx` em `userId,type,date`
- `user_card_date_idx` em `userId,cardId,date`

### installments

Use esta tabela quando a segunda versão precisar materializar cada parcela para consultas rápidas por fatura.

| coluna | tipo | obrigatório |
|---|---|---:|
| userId | string 36 | sim |
| transactionId | string 36 | sim |
| installmentNumber | integer | sim |
| totalInstallments | integer | sim |
| amount | double | sim |
| dueDate | datetime | sim |
| cardId | string 36 | não |
| status | string 30 | sim |

Índices:
- `userId_dueDate_idx`
- `transactionId_idx`

### recurring_expenses

| coluna | tipo | obrigatório |
|---|---|---:|
| userId | string 36 | sim |
| name | string 100 | sim |
| amount | double | sim |
| category | string 60 | sim |
| type | string 30 | sim |
| frequency | string 30 | sim |
| dueDay | integer | não |
| active | boolean | sim |
| notes | string 300 | não |

Índice: `userId_active_idx`.

### investments

| coluna | tipo | obrigatório |
|---|---|---:|
| userId | string 36 | sim |
| name | string 100 | sim |
| institution | string 100 | sim |
| type | string 40 | sim |
| initialAmount | double | sim |
| monthlyContribution | double | sim |
| cdiPct | double | não |
| annualRatePct | double | não |
| termMonths | integer | não |
| objective | string 100 | não |

Índice: `userId_idx`.

### investment_transactions

| coluna | tipo | obrigatório |
|---|---|---:|
| userId | string 36 | sim |
| investmentId | string 36 | sim |
| date | datetime | sim |
| type | string 30 | sim |
| amount | double | sim |
| notes | string 300 | não |

Índices:
- `investmentId_date_idx`
- `userId_date_idx`

### goals

| coluna | tipo | obrigatório |
|---|---|---:|
| userId | string 36 | sim |
| name | string 100 | sim |
| targetAmount | double | sim |
| currentAmount | double | sim |
| deadline | datetime | não |
| monthlyContribution | double | sim |
| objective | string 100 | não |
| notes | string 300 | não |

Índice: `userId_idx`.

## Permissões

Recomendação para dados privados:

- table-level: não conceder READ/UPDATE/DELETE para `Any`.
- create: conceder a usuários autenticados quando necessário.
- row security: habilitado.
- em cada row, READ/UPDATE/DELETE para `Role.user(userId)`.

O Appwrite documenta que permissões podem existir em nível de tabela e linha e que, com Row Security, as permissões individuais das linhas controlam o acesso. citeturn688048search0turn688048search13

## Autenticação

Ativar:
- Email/password
- recuperação por e-mail

O Account API é o caminho para signup/login em aplicações cliente. citeturn688048search5
