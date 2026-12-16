export const LESSONS = [
  {
    id: "estrutura",
    title: "Estrutura semântica",
    group: "Fundamentos",
    opener: "Organize uma página de observações com regiões reconhecíveis.",
    review: "Uma região descreve a função do conteúdo. O main marca o conteúdo dominante; header e footer podem descrever a página ou uma seção, dependendo de onde aparecem.",
    hint: "Não coloque o título apenas em negrito. Use h1 para o assunto principal e coloque o parágrafo dentro de main.",
    challenge: "Transforme o cartão genérico em uma pequena página de observações. Use header para o título, main para o texto principal e footer para a nota final.",
    initial: `<div>Diário da praça</div>
<div>
  <p>Hoje observei as árvores perto dos bancos.</p>
</div>
<div>Notas de campo</div>`,
    solution: `<header>
  <h1>Diário da praça</h1>
</header>
<main>
  <p>Hoje observei as árvores perto dos bancos.</p>
</main>
<footer>
  <p>Notas de campo</p>
</footer>`,
    criteria: [
      { id: 'header', rule: 'text', selector: "header h1", label: "O cabeçalho contém um h1 com texto." },
      { id: 'main', rule: 'text', selector: "main p", label: "O conteúdo principal contém um parágrafo." },
      { id: 'footer', rule: 'text', selector: "footer", label: "O rodapé contém uma nota." },
    ],
  },
  {
    id: "titulos",
    title: "Hierarquia de títulos",
    group: "Fundamentos",
    opener: "Organize instruções por assunto, sem escolher títulos só pelo tamanho.",
    review: "Um título de nível 3 subdivide uma seção de nível 2. Quando você termina um subtópico, pode voltar ao nível 2. A hierarquia é independente do tamanho visual.",
    hint: "Leia só os títulos em ordem. Eles devem contar a estrutura, mesmo sem o texto dos parágrafos.",
    challenge: "Dê um h1 ao roteiro, um h2 à seção de chegada e um h3 ao subtópico da bicicleta. A ordem não deve pular níveis.",
    initial: `<p>Roteiro na praça</p>
<h3>Chegada</h3>
<p>Comece pelo portão norte.</p>
<h5>Se vier de bicicleta</h5>
<p>Use o bicicletário ao lado do portão.</p>`,
    solution: `<h1>Roteiro na praça</h1>
<h2>Chegada</h2>
<p>Comece pelo portão norte.</p>
<h3>Se vier de bicicleta</h3>
<p>Use o bicicletário ao lado do portão.</p>`,
    criteria: [
      { id: 'title', rule: 'text', selector: "h1", label: "Há um título principal preenchido." },
      { id: 'second', rule: 'text', selector: "h2", label: "Há um subtítulo de nível 2." },
      { id: 'third', rule: 'text', selector: "h3", label: "Há uma subdivisão de nível 3." },
      { id: 'levels', rule: 'heading-order', label: "A ordem começa em h1 e não pula níveis ao aprofundar." },
    ],
  },
  {
    id: "listas",
    title: "Listas e sequência",
    group: "Fundamentos",
    opener: "Diferencie inventário de instruções que dependem de ordem.",
    review: "O marcador visual não define a semântica. A lista ordenada representa passos com sequência; a lista não ordenada reúne itens que podem ser lidos em outra ordem.",
    hint: "Cada item precisa de um li dentro da lista correspondente. Linhas separadas por br não dão estrutura de lista.",
    challenge: "Transforme os materiais em ul com três itens. Organize os passos em ol com pelo menos dois itens na ordem de preparação.",
    initial: `<h1>Preparar um caderno de campo</h1>
<h2>Materiais</h2>
<p>Papel, lápis, pasta.</p>
<h2>Passos</h2>
<p>Numere as folhas. Guarde-as na pasta.</p>`,
    solution: `<h1>Preparar um caderno de campo</h1>
<h2>Materiais</h2>
<ul>
  <li>Papel</li>
  <li>Lápis</li>
  <li>Pasta</li>
</ul>
<h2>Passos</h2>
<ol>
  <li>Numere as folhas.</li>
  <li>Guarde-as na pasta.</li>
</ol>`,
    criteria: [
      { id: 'materials', rule: 'count', selector: "ul > li", label: "Há três ou mais materiais na lista não ordenada.", minimum: 3 },
      { id: 'steps', rule: 'count', selector: "ol > li", label: "Há dois ou mais passos na lista ordenada.", minimum: 2 },
    ],
  },
  {
    id: "navegacao",
    title: "Links e fragmentos",
    group: "Navegação",
    opener: "Crie um índice de seções que funciona sem JavaScript.",
    review: "O texto do link deve esclarecer para onde ele leva. O fragmento depois de # deve corresponder exatamente ao id do destino; cada id precisa ser único.",
    hint: "O # fica no href, não no id. Experimente Tab e Enter na prévia.",
    challenge: "Inclua dois links internos dentro de nav, com destinos diferentes para horários e mapa. Dê nomes claros aos links e use ids únicos.",
    initial: `<nav>
  <a>Veja aqui</a>
  <a>Mais</a>
</nav>
<section>
  <h2>Horários</h2>
  <p>O encontro começa às nove.</p>
</section>
<section>
  <h2>Mapa</h2>
  <p>Use o portão principal como referência.</p>
</section>`,
    solution: `<nav aria-label="Nesta página">
  <a href="#horarios">Horários</a>
  <a href="#mapa">Mapa</a>
</nav>
<section id="horarios">
  <h2>Horários</h2>
  <p>O encontro começa às nove.</p>
</section>
<section id="mapa">
  <h2>Mapa</h2>
  <p>Use o portão principal como referência.</p>
</section>`,
    criteria: [
      { id: 'links', rule: 'count', selector: "nav a[href^='#']", label: "A navegação tem pelo menos dois links internos.", minimum: 2 },
      { id: 'targets', rule: 'fragments', selector: 'nav a', minimum: 2, label: "Os links do índice chegam a pelo menos dois destinos distintos." },
      { id: 'ids', rule: 'unique-ids', label: "Os ids não estão vazios ou repetidos." },
    ],
  },
  {
    id: "figuras",
    title: "Imagens e legendas",
    group: "Conteúdo",
    opener: "Dê contexto a uma figura sem depender só da imagem.",
    review: "O alt comunica o que importa visualmente; a legenda pode identificar ou contextualizar a figura. Uma imagem puramente decorativa deve ter alt vazio. A prévia substitui toda imagem por um desenho local, sem consultar URLs.",
    hint: "Mantenha a legenda dentro de figure e não escreva a URL da imagem como texto alternativo.",
    challenge: "Agrupe a imagem e a nota em figure, use figcaption e adicione um alt não vazio à ilustração informativa.",
    initial: `<h1>Trilha de observação</h1>
<img src="trilha.png" width="180" height="88">
<p>Ilustração do percurso imaginário.</p>`,
    solution: `<h1>Trilha de observação</h1>
<figure>
  <img src="trilha.png" width="180" height="88"
    alt="Silhueta de um caminho entre dois morros">
  <figcaption>Ilustração do percurso imaginário.</figcaption>
</figure>`,
    criteria: [
      { id: 'figure', rule: 'present', selector: "figure > img", label: "A ilustração está dentro de figure." },
      { id: 'alternative', rule: 'present', selector: "figure img[alt]:not([alt=''])", label: "O atributo alt está preenchido." },
      { id: 'note', rule: 'text', selector: "figure figcaption", label: "A figura tem uma legenda com texto." },
    ],
  },
  {
    id: "contato",
    title: "Campos com rótulos",
    group: "Formulários",
    opener: "Associe textos a campos usando HTML nativo.",
    review: "Um placeholder desaparece durante a digitação e não substitui um label. Um label pode envolver o controle ou usar for com o mesmo valor que o id do controle. A prévia não envia formulários.",
    hint: "Use type=email para o e-mail, required no campo obrigatório e type=submit no botão.",
    challenge: "Associe rótulos ao e-mail e ao comentário. Torne o e-mail obrigatório e adicione um botão de envio com texto.",
    initial: `<form>
  <input placeholder="Seu e-mail">
  <textarea placeholder="Sua observação"></textarea>
</form>`,
    solution: `<form>
  <label for="contato">E-mail de exemplo</label>
  <input type="email" id="contato" name="contato" required>
  <label for="observacao">Observação</label>
  <textarea id="observacao" name="observacao" rows="3"></textarea>
  <button type="submit">Testar envio local</button>
</form>`,
    criteria: [
      { id: 'email', rule: 'present', selector: "form input[type='email'][required]", label: "O e-mail tem tipo adequado e é obrigatório." },
      { id: 'labels', rule: 'label', selector: "form input, form textarea", label: "Campos têm label associado." },
      { id: 'submit', rule: 'text', selector: "form button[type='submit']", label: "Há um botão de envio identificado." },
    ],
  },
  {
    id: "opcoes",
    title: "Grupo de opções",
    group: "Formulários",
    opener: "Comunique o que um grupo de escolhas representa.",
    review: "Botões de opção com o mesmo name formam uma seleção única. Fieldset e legend explicam a pergunta do grupo, e cada label identifica uma alternativa.",
    hint: "Dê o mesmo name a todos os radios e ids diferentes quando usar for.",
    challenge: "Agrupe dois controles radio com fieldset e legend, dê a ambos name=turno e associe os rótulos das duas opções.",
    initial: `<form>
  <p>Qual período você prefere?</p>
  <input type="radio"> Manhã
  <input type="radio"> Tarde
</form>`,
    solution: `<form>
  <fieldset>
    <legend>Qual período você prefere?</legend>
    <label><input type="radio" name="turno" value="manha"> Manhã</label>
    <label><input type="radio" name="turno" value="tarde"> Tarde</label>
  </fieldset>
</form>`,
    criteria: [
      { id: 'legend', rule: 'text', selector: "fieldset legend", label: "O grupo inclui uma pergunta em legend." },
      { id: 'radio', rule: 'count', selector: "fieldset input[type='radio'][name='turno']", label: "Duas opções compartilham o nome turno.", minimum: 2 },
      { id: 'label', rule: 'label', selector: "fieldset input[type='radio']", label: "Cada opção tem um label associado." },
    ],
  },
  {
    id: "tabelas",
    title: "Tabelas com cabeçalhos",
    group: "Conteúdo",
    opener: "Relaciona os dados de uma tabela aos seus cabeçalhos.",
    review: "Tabelas representam relações entre linhas e colunas, não o layout geral. Caption explica o assunto. Para esta tabela simples, th com scope=col identifica cada coluna.",
    hint: "Use thead para o cabeçalho e tbody para as linhas de dados. Cada linha precisa ter a mesma quantidade de células que o cabeçalho.",
    challenge: "Estruture a agenda com caption, uma linha de cabeçalho com pelo menos duas colunas e duas linhas de dados.",
    initial: `<h1>Agenda da praça</h1>
<p>Horário | Atividade</p>
<p>09:00 | Caminhada</p>
<p>14:00 | Oficina</p>`,
    solution: `<h1>Agenda da praça</h1>
<table>
  <caption>Atividades de sábado</caption>
  <thead>
    <tr><th scope="col">Horário</th><th scope="col">Atividade</th></tr>
  </thead>
  <tbody>
    <tr><td>09:00</td><td>Caminhada</td></tr>
    <tr><td>14:00</td><td>Oficina</td></tr>
  </tbody>
</table>`,
    criteria: [
      { id: 'caption', rule: 'text', selector: "table caption", label: "Há uma legenda dentro da tabela." },
      { id: 'shape', rule: 'table-headers', label: "Cabeçalhos têm scope=col e as linhas seguem a mesma estrutura." },
      { id: 'rows', rule: 'count', selector: "table tbody tr", label: "Há duas ou mais linhas de dados.", minimum: 2 },
    ],
  },
  {
    id: "perguntas",
    title: "Perguntas expansíveis",
    group: "Navegação",
    opener: "Use um controle nativo para mostrar uma explicação sob demanda.",
    review: "Details pode conter conteúdo complementar e summary é o controle que o alterna. Use um resumo que faça sentido mesmo com a resposta fechada. Evite esconder informação indispensável ao fluxo.",
    hint: "Clique e experimente Enter ou Espaço no summary da prévia.",
    challenge: "Converta as duas perguntas em blocos details. Cada bloco precisa ter um summary e um parágrafo de resposta.",
    initial: `<h1>Perguntas sobre a oficina</h1>
<h2>Preciso levar ferramenta?</h2>
<p>Não. As ferramentas de prática são compartilhadas.</p>
<h2>Preciso chegar antes?</h2>
<p>Chegue dez minutos antes para escolher seu lugar.</p>`,
    solution: `<h1>Perguntas sobre a oficina</h1>
<details>
  <summary>Preciso levar ferramenta?</summary>
  <p>Não. As ferramentas de prática são compartilhadas.</p>
</details>
<details>
  <summary>Preciso chegar antes?</summary>
  <p>Chegue dez minutos antes para escolher seu lugar.</p>
</details>`,
    criteria: [
      { id: 'groups', rule: 'count', selector: "details", label: "Há dois blocos expansíveis.", minimum: 2 },
      { id: 'summaries', rule: 'count', selector: "details > summary:first-child", label: "Cada exemplo tem um summary como primeiro filho.", minimum: 2 },
      { id: 'answers', rule: 'count', selector: "details > p", label: "Há dois parágrafos de resposta.", minimum: 2 },
    ],
  },
  {
    id: "texto",
    title: "Citações e ênfase",
    group: "Conteúdo",
    opener: "Separe a fala citada da explicação de quem escreve.",
    review: "Blockquote significa uma citação em bloco, enquanto em marca ênfase e strong comunica importância. Cite identifica o título de uma obra ou referência, não um nome solto por padrão.",
    hint: "Não aplique blockquote só para ganhar recuo visual. Ele deve envolver o trecho citado.",
    challenge: "Marque a frase do caderno com blockquote, identifique o título da fonte com cite e indique a instrução importante com strong.",
    initial: `<h1>Registro de observações</h1>
<p>Ao amanhecer, as folhas estavam úmidas.</p>
<p>Caderno da praça, registro de junho.</p>
<p>Não entre na área de manutenção.</p>`,
    solution: `<h1>Registro de observações</h1>
<blockquote>
  <p>Ao amanhecer, as folhas estavam úmidas.</p>
</blockquote>
<p><cite>Caderno da praça</cite>, registro de junho.</p>
<p><strong>Não entre na área de manutenção.</strong></p>`,
    criteria: [
      { id: 'quote', rule: 'text', selector: "blockquote p", label: "O trecho citado está em um parágrafo dentro de blockquote." },
      { id: 'source', rule: 'text', selector: "cite", label: "A referência contém o título da obra ou do material." },
      { id: 'important', rule: 'text', selector: "p strong", label: "A instrução importante tem texto marcado com strong." },
    ],
  },
  {
    id: 'glossario',
    title: "Listas de definição",
    group: 'Conteúdo',
    opener: "Dê termos e significados a um glossário local.",
    review: "Uma lista de descrição alterna termos e descrições. Use dl para o bloco, dt para o termo e dd para a explicação; não é uma lista numerada.",
    hint: "Use um par dt e dd por termo para este exemplo. Não coloque dt dentro de p.",
    challenge: "Converta as duas entradas em uma lista de descrição, com dois pares de termo e explicação.",
    initial: `<h1>Glossário da trilha</h1>
<p>Dossel — camada superior das copas.</p>
<p>Sub-bosque — vegetação sob o dossel.</p>`,
    solution: `<h1>Glossário da trilha</h1>
<dl>
  <dt>Dossel</dt>
  <dd>Camada superior das copas.</dd>
  <dt>Sub-bosque</dt>
  <dd>Vegetação sob o dossel.</dd>
</dl>`,
    criteria: [
      { id: 'terms', rule: 'count', selector: "dl > dt", label: "Há dois ou mais termos em dt.", minimum: 2 },
      { id: 'descriptions', rule: 'count', selector: "dl > dt + dd", label: "Há dois pares consecutivos de termo e descrição.", minimum: 2 },
    ],
  },
  {
    id: 'seletor',
    title: "Seleção com grupos",
    group: 'Formulários',
    opener: "Organize alternativas em um menu sem duplicar campos.",
    review: "O nome do select representa a pergunta. Um optgroup rotulado agrupa escolhas sem se tornar uma opção selecionável. A opção em branco evita aceitar um valor não escolhido em um campo obrigatório.",
    hint: "Associe label ao select e use required. Dê label a cada optgroup, não apenas texto solto.",
    challenge: "Monte um seletor obrigatório de atividade, com duas famílias de opções e um rótulo associado.",
    initial: `<form>
  <p>Atividade</p>
  <input name="atividade">
  <p>Ao ar livre: Caminhada, Observação.</p>
  <p>Na sala: Oficina, Leitura.</p>
</form>`,
    solution: `<form>
  <label for="atividade">Atividade</label>
  <select id="atividade" name="atividade" required>
    <option value="">Escolha uma atividade</option>
    <optgroup label="Ao ar livre">
      <option value="caminhada">Caminhada</option>
      <option value="observacao">Observação</option>
    </optgroup>
    <optgroup label="Na sala">
      <option value="oficina">Oficina</option>
      <option value="leitura">Leitura</option>
    </optgroup>
  </select>
</form>`,
    criteria: [
      { id: 'control', rule: 'present', selector: "form select[required]", label: "Há um seletor obrigatório dentro do formulário." },
      { id: 'label', rule: 'label', selector: "form select", label: "O seletor tem rótulo." },
      { id: 'groups', rule: 'count', selector: "select optgroup[label]:not([label='']) > option", label: "As opções pertencem a grupos rotulados.", minimum: 4 },
      { id: 'empty', rule: 'present', selector: "select[required] > option:first-child[value='']", label: "Há uma opção inicial sem valor." },
    ],
  },
  {
    id: 'atribuicao',
    title: "Tempo legível por máquina",
    group: 'Conteúdo',
    opener: "Mostre uma data legível sem perder seu valor estruturado.",
    review: "Com datetime, o texto de time pode usar a forma natural da língua sem perder um valor estável. Para data civil use ano, mês e dia; duração e horário são casos diferentes.",
    hint: "Use datetime=2027-05-12 para 12 de maio de 2027. Não inclua fuso horário em uma data que não especifica hora.",
    challenge: "Marque a data prevista para a atividade e dê um título próprio ao aviso usando article.",
    initial: `<div>
  <b>Visita de maio</b>
  <p>Encontro previsto para 12 de maio de 2027.</p>
</div>`,
    solution: `<article>
  <h1>Visita de maio</h1>
  <p>Encontro previsto para <time datetime="2027-05-12">12 de maio de 2027</time>.</p>
</article>`,
    criteria: [
      { id: 'headline', rule: 'text', selector: "article h1", label: "O aviso tem título próprio." },
      { id: 'date', rule: 'attribute', selector: "article time", label: "A data tem o valor estruturado correto.", name: 'datetime', value: '2027-05-12' },
    ],
  },
  {
    id: 'atalho',
    title: "Link de salto",
    group: 'Navegação',
    opener: "Ofereça um atalho para a região principal antes da navegação.",
    review: "O link de salto deve aparecer cedo na ordem de foco. Ao ativá-lo, a pessoa pode seguir do conteúdo principal sem atravessar os links repetidos. O teste não substitui verificar Tab e Enter.",
    hint: "Coloque o link antes de nav e aponte #conteudo para main id=conteudo. Use a prévia para testar a navegação por teclado.",
    challenge: "Crie um link para pular a navegação, mantenha o título dentro de main e use um alvo de fragmento válido.",
    initial: `<nav aria-label="Página">
  <a href="#conteudo">Notícias</a>
</nav>
<section>
  <h1>Diário de atividades</h1>
  <p>Leia o registro da última oficina.</p>
</section>`,
    solution: `<a href="#conteudo">Pular para o conteúdo principal</a>
<nav aria-label="Página">
  <a href="#conteudo">Notícias</a>
</nav>
<main id="conteudo">
  <h1>Diário de atividades</h1>
  <p>Leia o registro da última oficina.</p>
</main>`,
    criteria: [
      { id: 'before', rule: 'text', selector: "a[href='#conteudo']:has(+ nav)", label: "O link de salto com texto vem imediatamente antes de nav." },
      { id: 'target', rule: 'text', selector: "main#conteudo > h1", label: "O destino principal tem id e título." },
      { id: 'fragments', rule: 'fragments', label: "Os fragmentos correspondem a destinos existentes." },
    ],
  },
  {
    id: 'unidades',
    title: "Medidor versus progresso",
    group: 'Conteúdo',
    opener: "Escolha um elemento de acordo com o tipo de quantidade.",
    review: "Progress representa avanço de uma tarefa. Meter representa um valor em uma escala conhecida. Em ambos, valor textual adjacente e nome claro ajudam a interpretar o indicador.",
    hint: "Use max tanto na meta de revisão quanto na escala do medidor; a escala do exemplo vai de 0 a 100.",
    challenge: "Marque 3 de 6 fichas concluídas com progress e nível de umidade 65% com meter. Dê nomes aos controles.",
    initial: `<p>Revisão: 3 de 6 fichas.</p>
<p>Umidade relativa: 65%.</p>`,
    solution: `<p>Revisão: 3 de 6 fichas.</p>
<progress aria-label="Fichas revisadas" value="3" max="6">3 de 6</progress>
<p>Umidade relativa: 65%.</p>
<meter aria-label="Umidade relativa" value="65" min="0" max="100">65%</meter>`,
    criteria: [
      { id: 'progress', rule: 'present', selector: "progress[value='3'][max='6'][aria-label]", label: "O avanço da revisão usa progress com valor e limite." },
      { id: 'meter', rule: 'present', selector: "meter[value='65'][min='0'][max='100'][aria-label]", label: "A umidade usa meter numa escala de zero a cem." },
    ],
  },
  {
    id: 'validacao',
    title: 'Restrições de campos',
    group: 'Formulários',
    opener: 'Use limites nativos que o navegador pode verificar sem scripts.',
    review: 'Use min, max e step para grandezas numéricas. Para texto, minlength e maxlength expressam tamanho. Também apresente a regra em texto; atributo sozinho não ajuda quem ainda está preenchendo.',
    hint: 'Escolha input type=number para a quantidade e use textarea para a nota. Os dois controles precisam de rótulos.',
    challenge: 'Prepare um formulário de exemplo: quantidade inteira entre 1 e 8 e nota de até 120 caracteres. Não coloque dados reais no laboratório.',
    initial: `<form>
  <p>Quantidade (1 a 8)</p>
  <input name="quantidade">
  <p>Nota de até 120 caracteres</p>
  <input name="nota">
</form>`,
    solution: `<form>
  <label for="quantidade">Quantidade (1 a 8)</label>
  <input id="quantidade" name="quantidade"
    type="number" min="1" max="8" step="1" required>
  <label for="nota">Nota de até 120 caracteres</label>
  <textarea id="nota" name="nota" maxlength="120"></textarea>
  <button type="submit">Verificar exemplo</button>
</form>`,
    criteria: [
      { id: 'number', rule: 'present', selector: "input[type='number'][min='1'][max='8'][step='1'][required]", label: 'A quantidade obrigatória aceita inteiros de 1 a 8.' },
      { id: 'limit', rule: 'present', selector: "textarea[maxlength='120']", label: 'O campo de nota limita o texto a 120 caracteres.' },
      { id: 'names', rule: 'label', selector: 'form input, form textarea', label: 'A quantidade e a nota têm rótulos.' },
    ],
  },
  {
    id: 'idioma',
    title: 'Mudança de idioma',
    group: 'Conteúdo',
    opener: 'Indique quando parte de uma frase está em outro idioma.',
    review: 'O atributo lang informa o idioma de um trecho. Um leitor de tela pode trocar a pronúncia quando encontra essa marcação. A palavra exibida deve continuar compreensível no contexto.',
    hint: 'Use span com lang para uma expressão no meio de uma frase. O atributo translate não é equivalente a lang.',
    challenge: 'Em um parágrafo em português, destaque a expressão inglesa field notes com lang=en e a expressão espanhola cuaderno com lang=es.',
    initial: `<h1>Anotações em outras línguas</h1>
<p>Em inglês, use field notes. Em espanhol, use cuaderno.</p>`,
    solution: `<h1>Anotações em outras línguas</h1>
<p>
  Em inglês, use <span lang="en">field notes</span>.
  Em espanhol, use <span lang="es">cuaderno</span>.
</p>`,
    criteria: [
      { id: 'english', rule: 'text', selector: "p span[lang='en']", label: 'Há um trecho em inglês marcado dentro do parágrafo.' },
      { id: 'spanish', rule: 'text', selector: "p span[lang='es']", label: 'Há um trecho em espanhol marcado dentro do parágrafo.' },
    ],
  },
  {
    id: 'fragmento-final',
    title: "Página de oficina",
    group: 'Revisão',
    opener: "Combine estrutura, links, imagem, formulário e seções em um documento curto.",
    review: "Revise a página por camadas: primeiro título e regiões, depois destinos, depois nomes dos controles e alternativas. O critério automático não decide se o texto é claro ou se os dados informados são úteis.",
    hint: "Teste o link com teclado e troque informações reais por exemplos. O formulário da bancada não envia nada.",
    challenge: "Monte uma página para uma oficina fictícia, com título principal, navegação funcional, imagem com alternativa e um campo identificado para observações.",
    initial: `<div>Oficina do parque</div>
<a href="#material">Material necessário</a>
<p>Traga um caderno.</p>
<img src="parque.png">
<input placeholder="Uma observação">`,
    solution: `<header>
  <h1>Oficina do parque</h1>
  <nav aria-label="Nesta página">
    <a href="#material">Material necessário</a>
    <a href="#anotacao">Anotação de exemplo</a>
  </nav>
</header>
<main>
  <section id="material">
    <h2>Material necessário</h2>
    <p>Traga um caderno.</p>
    <img src="parque.png" alt="Caminho entre dois morros">
  </section>
  <section id="anotacao">
    <h2>Anotação de exemplo</h2>
    <form>
      <label for="nota">Uma observação</label>
      <input id="nota" name="nota">
      <button type="submit">Testar formulário</button>
    </form>
  </section>
</main>`,
    criteria: [
      { id: 'title', rule: 'text', selector: "header > h1", label: "O nome da oficina está em um h1 no cabeçalho." },
      { id: 'fragment', rule: 'fragments', label: "Os links internos chegam a destinos." },
      { id: 'figure', rule: 'present', selector: "main img[alt]:not([alt=''])", label: "A imagem do conteúdo principal tem uma alternativa." },
      { id: 'fields', rule: 'label', selector: "main form input", label: "O campo da anotação tem label." },
      { id: 'levels', rule: 'heading-order', label: "Os títulos seguem uma sequência sem saltos." },
    ],
  },
];

export function lessonById(id) {
  return LESSONS.find((lesson) => lesson.id === id);
}
