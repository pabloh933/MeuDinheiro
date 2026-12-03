# Meu Dinheiro

App para organizar o dinheiro de casa. Funciona no celular e no computador, com ou sem internet.

## O que dá para fazer

| Tela | Para que serve |
|---|---|
| **Painel** | Ver o saldo de hoje, o que falta pagar e receber e a previsão dos próximos 30 dias. |
| **Contas** | Controlar contas a pagar e a receber, únicas ou repetidas (aluguel, internet, salário). |
| **Extrato** | Ver tudo o que entrou e saiu. Importar o extrato do banco. |
| **Cartões** | Acompanhar faturas, compras parceladas, assinaturas e limite. |
| **Dívidas** | Anotar empréstimos e cheque especial, e montar um plano para quitar. |
| **Planos** | Definir limite de gasto por categoria, criar metas e ver relatórios. |

O botão do olho esconde os valores na tela.

## Cada pessoa tem os próprios dados

Cada pessoa da família entra com seu e-mail e senha. Uma conta não vê nem muda os dados da outra.
Quem usa a mesma conta em dois aparelhos vê os mesmos dados nos dois.

No mesmo aparelho, use um perfil de navegador para cada pessoa.

## Como começar

1. Cadastre suas contas de banco, com o saldo atual.
2. Cadastre cartões e dívidas.
3. Cadastre as contas que se repetem todo mês.
4. Nos **Planos**, defina seus limites de gasto.

## Como o app faz as contas

- **Compra no cartão** conta como gasto no mês da compra. Pagar a fatura não conta de novo.
- **Transferência** entre contas suas não é gasto nem entrada.
- **Previsão de 30 dias** considera que as contas atrasadas serão pagas hoje.
- **Plano para quitar** é uma estimativa. Usa as taxas que você informou e não inclui multas nem tarifas.

## Importar extrato

Aceita arquivos **OFX** e **CSV** baixados do site ou do app do banco. Antes de gravar, o app mostra cada linha, marca as repetidas e reconhece contas que você já tinha anotado. Confira a coluna e o sinal dos valores no CSV, porque cada banco usa um formato.

## Segurança

- Os dados ficam no aparelho e no Firebase da família.
- O app não se conecta ao banco e não pede senha do banco.
- O app não tem senha própria para abrir. Proteja o aparelho com senha.
- Quem administra o projeto no Firebase consegue ver os dados de todos pelo console.
- Faça um backup de vez em quando, em **Ajustes**. O arquivo não é protegido por senha.

## Para quem mantém o código

Não precisa instalar nada nem compilar. É HTML, CSS e JavaScript.

| Arquivo | Conteúdo |
|---|---|
| `app/index.html` | Telas, estilo e regras de cálculo |
| `app/sync.js` | Login e sincronização com o Firebase |
| `app/config.js` | `apiKey` e `projectId` do Firebase |
| `app/sw.js` | Uso sem internet |
| `firestore.rules` | Impede uma conta de acessar os dados da outra |

Para testar no computador: `python -m http.server 8000 -d app` e abra <http://localhost:8000>.

Para publicar, siga o [PUBLICAR.md](PUBLICAR.md).
