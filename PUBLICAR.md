# Como publicar o Meu Dinheiro

Você faz isto uma vez. Precisa de uma conta Google, uma conta no GitHub e do [Git](https://git-scm.com).
O nome dos botões pode mudar um pouco.

## 1. Criar o projeto no Firebase

Crie um projeto **novo**. Não use o do Meu Serviço.

1. Entre em <https://console.firebase.google.com> e crie o projeto no plano grátis (Spark).
2. Abra o **Firestore Database** e crie o banco. **Não é o Realtime Database**, que é outro produto.
   - Edição: **Standard**
   - ID do banco: **(default)**
   - Local: **southamerica-east1 (São Paulo)**. Não dá para trocar depois.
   - Modo: **produção**
3. Em **Authentication > Método de login**, ative **E-mail/senha**.
4. Em **Authentication > Usuários**, crie um usuário para **cada pessoa da família**.
5. Em **Authentication > Configurações > Ações do usuário**, desligue a criação de contas. Assim, só você cria contas.

Não ative a exigência do **App Check**. O app não usa esse recurso e pararia de sincronizar.

## 2. Preencher o config.js

1. Na página inicial do projeto, clique em **+ Adicionar app** e escolha o ícone **`</>`** (Web).
2. Dê um nome e registre. Não marque o Hosting.
3. Copie `apiKey` e `projectId` para `app/config.js`:

```js
window.MD_CLOUD = {
  apiKey: 'AIza...',
  projectId: 'nome-do-projeto'
};
```

Esses valores não são senhas. Quem protege os dados são o login e as regras do passo 3.

## 3. Proteger o banco

Sem este passo, o app entra na conta, mas não sincroniza.

1. Abra **Firestore Database > Regras**.
2. Apague o que estiver lá e cole todo o conteúdo de `firestore.rules`.
3. Clique em **Publicar**.

## 4. Publicar pelo GitHub

1. Em <https://github.com/new>, crie um repositório **novo e vazio**. No plano grátis, ele precisa ser **público**. O código fica visível; os dados da família, não.
2. Em **Settings > Pages**, no campo **Source**, escolha **GitHub Actions**.
3. Abra o terminal **dentro da pasta `meu-dinheiro`**. Troque `USUARIO` e `REPOSITORIO` e rode:

```
git init -b main
git add .
git commit -m "Primeira versao"
git remote add origin https://github.com/USUARIO/REPOSITORIO.git
git push -u origin main
```

4. Na aba **Actions**, espere ficar verde.
5. O app estará em `https://USUARIO.github.io/REPOSITORIO/`.

Se enviar os arquivos pelo site do GitHub, confira se a pasta `.github` também foi. Ela pode estar oculta no computador, e sem ela nada é publicado.

## 5. Instalar

- **Android (Chrome):** menu > **Instalar app** ou **Adicionar à tela inicial**.
- **iPhone (Safari):** **Compartilhar > Adicionar à Tela de Início**. Abra pelo ícone e só então entre na conta.
- **Computador (Chrome ou Edge):** ícone de instalar na barra de endereço.

Cada pessoa entra com o próprio e-mail e senha, pelo botão da nuvem. Espere aparecer **Sincronizado**.

## 6. Avisos de vencimento no celular (opcional)

Com isto, o app avisa as contas que vencem hoje, amanhã ou atrasadas, mesmo fechado. Quem manda o aviso é o GitHub, a cada 30 minutos, e não custa nada. Depende da nuvem (passos 1 a 4).

1. **Regras:** abra `firestore.rules`, copie o conteúdo e publique de novo em **Firestore Database > Regras** (passo 3). Há uma regra nova para o cadastro dos avisos.
2. **Chave do servidor:** no Firebase, abra **Configurações do projeto > Contas de serviço** e clique em **Gerar nova chave privada**. Vai baixar um arquivo `.json`.
3. **Segredos no GitHub:** no repositório, abra **Settings > Secrets and variables > Actions > New repository secret** e crie dois:
   - `FIREBASE_SERVICE_ACCOUNT`: cole **todo** o conteúdo do arquivo `.json`.
   - `VAPID_PRIVATE_KEY`: a chave privada dos avisos (a pública já está no `app/config.js`, campo `vapid`).
4. **Testar:** na aba **Actions**, escolha **Avisos**, clique em **Run workflow**, marque **Enviar agora** e rode. No log deve aparecer "Enviados: 1" (ou mais).
5. **Em cada aparelho:** abra o app, entre na nuvem, vá em **Ajustes > Avisos de vencimento** e toque em **Ativar avisos neste aparelho**. No iPhone, o app precisa estar instalado na tela inicial (iOS 16.4 ou mais novo).

Cada aparelho escolhe o horário do aviso. O app manda ao servidor só a lista de contas a pagar dos próximos 45 dias (nome, valor e data), no seu cadastro, que só você lê. O log do GitHub é público, mas o programa não escreve nomes nem valores nele.

Para trocar as chaves dos avisos, rode `node avisos/gerar-chaves.mjs`, ponha a chave pública em `app/config.js`, a privada no segredo `VAPID_PRIVATE_KEY`, e ative os avisos de novo em cada aparelho.
O GitHub desliga agendamentos de repositórios sem nenhuma atividade por 60 dias. Se isso acontecer, é só reativar em **Actions > Avisos**.

## Para atualizar

```
git add .
git commit -m "O que mudou"
git push
```

Depois, feche e abra o app. Se mudar o `firestore.rules`, repita o passo 3.

## Se não sincronizar

| O que aparece | O que conferir |
|---|---|
| A publicação falha em "Conferir o config.js" | Os valores do passo 2 |
| `PERMISSION_DENIED` | As regras do passo 3, no Firestore e no projeto certo |
| E-mail ou senha errados | Se o usuário foi criado no passo 1 |
