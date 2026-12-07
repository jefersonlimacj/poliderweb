# PoliderWeb

Vitrine institucional e interface do gabinete Políder em React, TypeScript e Vite, com a marca e os estilos do site original.

```sh
pnpm dev
pnpm build
```

A rota `/` mostra a vitrine. O acesso de equipe fica em `/sistema/entrar` e pede o identificador do gabinete, o e-mail e a senha. Owner e Seller entram em `/sistema/plataforma` com e-mail e senha. Use contas cadastradas na API e um gabinete com licença ativa para acessar a operação.

Inicie o PoliderAPI localmente antes de entrar. O Web usa `http://127.0.0.1:4000/` por padrão. Defina `VITE_GRAPHQL_URL` quando precisar apontar para outro endpoint. Os hooks Apollo consultam e gravam os registros na API GraphQL. A sessão fica na aba e as preferências de tema e menu ficam no navegador.

Em hospedagem estática, configure o fallback das rotas do React Router para `index.html`. O build é gerado em `dist`.

## Importação e exportação de pessoas

Em **Pessoas**, o líder define quais dados adicionais são exigidos em **Campos obrigatórios**. O CPF permanece obrigatório e único no gabinete. Líderes e coordenadores podem baixar o modelo em **Importar CSV** ou exportar os cadastros do gabinete em **Exportar CSV**. Use os cabeçalhos do modelo e mantenha **Contato 1**, **Contato 2**, CPF, documentos e CEP como texto para preservar zeros à esquerda.

Cada arquivo pode ter até 5.000 pessoas e 2 MB. Use CSV UTF-8, datas em `DD/MM/AAAA` ou `AAAA-MM-DD` e um CPF por linha. Quando o cadastro exige liderança, informe o nome de uma liderança do gabinete ou selecione uma liderança padrão para os registros que ainda precisam do vínculo.

A prévia indica os cadastros novos, as atualizações e as pendências. Cada CPF já cadastrado no gabinete recebe os valores preenchidos no CSV. As células vazias preservam os valores anteriores. Um CPF novo cria uma pessoa. Corrija as pendências antes de confirmar o lote. A exportação inclui cadastros ativos e inativos.

O CSV exporta o CPF com pontos e traço para preservar a leitura como texto em planilhas. Para arquivos que contêm apenas dígitos, importe a coluna CPF como **Texto** ao abrir a planilha. Se o programa já removeu o zero inicial, marque **Restaurar o zero inicial dos CPFs com 10 dígitos** antes de validar o CSV. A prévia informa quantos CPFs foram ajustados.
