# CODE — Laboratório de HTML

Uma coleção de oficinas para praticar HTML semântico com exemplos locais.
A antiga entrada `teste1.html` redireciona ao laboratório e mantém um link sem JavaScript.
O [login didático](login-demo.html) original permanece separado e inalterado:
não tem servidor, não autentica e não deve receber credenciais reais.

## Abra localmente

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Acesse <http://127.0.0.1:8000/>. Não é preciso Node.js para abrir o site.
Escolha uma oficina, edite o fragmento e use **Atualizar prévia** ou
**Conferir regras**. A comparação permite ver linhas adicionadas ou removidas
em relação ao início ou à solução; a estrutura detectada lista títulos,
regiões e controles. As regras cobrem o objetivo indicado de cada oficina,
não são validação HTML completa nem certificação de acessibilidade.

A prévia não executa scripts, não envia formulários, não carrega imagens
externas e não herda a origem do laboratório. Ela mostra uma ilustração
interna em todas as imagens. A exportação contém exatamente o fragmento
editado e não mantém o isolamento: abra somente código em que confia.
Os rascunhos ficam no armazenamento local do navegador. Sem JavaScript,
os enunciados e exemplos de referência ainda podem ser lidos.

## Desenvolver e validar

Edite as oficinas em `lab/js/lessons.js` ou os modelos em
`scripts/templates.js`. A geração produz HTML estático versionado.
O laboratório usa recursos locais, incluindo a ilustração de fallback
da cena 3D. O servidor de teste simula o subdiretório `/CODE/`.

```sh
npm ci                      # Node.js 24
npm run build
npm run check
npm test
npx playwright install chromium
npm run test:e2e             # Python 3 também necessário
```

Com o servidor local aberto e Chrome/Chromium instalado:

```sh
npm run lighthouse -- http://127.0.0.1:8000/ --only-categories=performance,accessibility
```
