export function escape(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

export function shell({ title, subtitle, prefix = './', kind, content }) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(subtitle)}">
  <meta name="theme-color" content="#0b1210">
  <title>${escape(title)}</title>
  <link rel="icon" href="${prefix}lab/code.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${prefix}lab/css/base.css">
  <link rel="stylesheet" href="${prefix}lab/css/${kind}.css">
  <script type="module" src="${prefix}lab/js/${kind}.js"></script>
</head>
<body>
  <a class="skip" href="#principal">Pular para o conteúdo</a>
  <header class="top shell">
    <a class="logo" href="${prefix}" aria-label="CODE, início"><img src="${prefix}lab/code.svg" width="35" height="35" alt=""> CODE<span>.</span></a>
    <nav aria-label="Principal">
      <a href="${prefix}#trilhas">Oficinas</a>
      <a href="${prefix}#metodo">Método</a>
      <a href="${prefix}login-demo.html">Login didático</a>
    </nav>
  </header>
  <main id="principal" tabindex="-1">
${content}
  </main>
  <footer class="foot shell">
    <a class="logo" href="${prefix}">CODE<span>.</span></a>
    <p>Laboratório de HTML, sem conta ou servidor de dados.</p>
    <a href="${prefix}#trilhas">Abrir oficinas</a>
  </footer>
</body>
</html>
`;
}

export function landing(lessons) {
  const groups = [...new Set(lessons.map((lesson) => lesson.group))];
  return shell({
    title: 'CODE — Laboratório de HTML',
    subtitle: 'Aprenda HTML editando exemplos locais, explorando a prévia e verificando critérios na página.',
    kind: 'home',
    content: `    <section class="intro shell" aria-labelledby="intro-title">
      <div class="pitch">
        <p class="kicker">Caderno aberto / edição 01</p>
        <h1 id="intro-title">Marque.<br><em>Experimente.</em></h1>
        <p>O navegador já sabe muito sobre uma página. Experimente HTML com exercícios locais e observe o que muda no conteúdo, na navegação e nos formulários.</p>
        <a class="button primary" href="#trilhas">Escolher uma oficina <span aria-hidden="true">↓</span></a>
      </div>
      <figure class="diagram" data-scene>
        <div class="diagram-box"><img src="./lab/layers.svg" width="620" height="490" alt="" fetchpriority="high"></div>
        <figcaption><span>FIG. 01</span> Documento · seção · elemento</figcaption>
      </figure>
      <p class="rail"><span>CODE / LAB</span><span>HTML SEMÂNTICO</span><span>${lessons.length} OFICINAS</span></p>
    </section>
    <section class="workshops shell" id="trilhas" aria-labelledby="workshops-title">
      <div class="section-head">
        <div><p class="kicker">01 / Oficinas</p><h2 id="workshops-title">Aprenda fazendo<em>.</em></h2></div>
        <p>Abra um exemplo inacabado. Edite o HTML, veja a prévia isolada e use as regras de cada exercício para conferir seu trabalho.</p>
      </div>
      <form class="filters" id="filter-form" role="search" aria-label="Oficinas" hidden>
        <label>Buscar oficina <input type="search" name="q" maxlength="120" placeholder="Ex.: tabelas"></label>
        <label>Assunto <select name="group"><option value="">Todos</option>${groups.map((group) => `<option>${escape(group)}</option>`).join('')}</select></label>
        <label>Progresso <select name="status"><option value="">Todos</option><option value="draft">Rascunhos</option><option value="solved">Verificadas</option></select></label>
        <button class="button primary">Aplicar</button>
      </form>
      <p class="dim status" id="filter-status" role="status">${lessons.length} oficinas</p>
      <ul class="lesson-grid">
${lessons.map((lesson, index) => `        <li data-lesson="${lesson.id}">
          <article class="lesson-card">
            <p class="kicker">LAB / ${String(index + 1).padStart(2, '0')} <span>${escape(lesson.group)}</span></p>
            <h3><a href="./lessons/${lesson.id}.html">${escape(lesson.title)}</a></h3>
            <p>${escape(lesson.opener)}</p>
            <p class="badge" data-progress hidden></p>
          </article>
        </li>`).join('\n')}
      </ul>
    </section>
    <section class="method shell" id="metodo" aria-labelledby="method-title">
      <div class="section-head" data-reveal>
        <div><p class="kicker">02 / Método</p><h2 id="method-title">Uma mudança por vez<em>.</em></h2></div>
        <p>Os testes são um ponto de partida. Confira também se o sentido do texto, a leitura e os controles funcionam para quem usa o site.</p>
      </div>
      <ol class="method-grid">
        <li><h3>Leia a tarefa</h3><p>Cada oficina descreve um objetivo observável. Veja o estado inicial e formule a menor mudança que resolve o problema.</p></li>
        <li><h3>Teste na prévia</h3><p>Só o fragmento editado aparece na prévia. Scripts, estilos inseridos e destinos de rede não são executados.</p></li>
        <li><h3>Confira e compare</h3><p>Os critérios apontam o que já está correto. Depois, revele uma solução comentada e experimente sua própria variação.</p></li>
      </ol>
      <p class="login-note">O <a href="./login-demo.html">login didático original</a> continua separado. Não autentica, não cria contas e não deve receber credenciais reais.</p>
    </section>`,
  });
}

function numberedSource(source) {
  return source.split('\n').map(escape).join('\n');
}

export function lessonPage(lesson, index, total, previous, next) {
  return shell({
    title: lesson.title + ' — CODE',
    subtitle: lesson.opener,
    kind: 'exercise',
    prefix: '../',
    content: `    <article class="exercise shell" data-lesson-id="${lesson.id}">
      <nav class="crumbs" aria-label="Localização"><a href="../#trilhas">Oficinas</a><span aria-hidden="true">/</span><span aria-current="page">${escape(lesson.title)}</span></nav>
      <header class="exercise-header">
        <p class="kicker">LAB / ${String(index + 1).padStart(2, '0')} de ${total} · ${escape(lesson.group)}</p>
        <h1>${escape(lesson.title)}<em>.</em></h1>
        <p>${escape(lesson.opener)}</p>
        <a class="button primary" href="#bancada">Ir para a bancada</a>
      </header>
      <div class="exercise-grid">
        <section class="pane exercise-brief" aria-labelledby="brief-title">
          <p class="kicker">01 / Enunciado</p>
          <h2 id="brief-title">O que você vai mudar</h2>
          <p>${escape(lesson.challenge)}</p>
          <details><summary>Pista</summary><p>${escape(lesson.hint)}</p></details>
          <details><summary>Por que isso importa?</summary><p>${escape(lesson.review)}</p></details>
        </section>
        <section class="pane exercise-criteria" aria-labelledby="criteria-title">
          <p class="kicker">02 / Critérios</p>
          <h2 id="criteria-title">O que o teste verifica</h2>
          <ol class="criterion-list">
${lesson.criteria.map(({ id, label }) => `            <li data-check="${id}"><span>${escape(label)}</span><strong data-result hidden></strong></li>`).join('\n')}
          </ol>
          <p class="dim">O resultado vale para estas regras, não como certificação de HTML ou acessibilidade.</p>
        </section>
      </div>
      <div class="pane workbench" id="bancada">
        <p class="kicker">03 / Bancada</p>
        <h2>Edite, visualize e confira</h2>
        <noscript><p>Ative JavaScript para editar com prévia. O código inicial e uma solução continuam disponíveis nesta página.</p></noscript>
        <section class="fallback" id="initial-source" aria-labelledby="initial-title">
          <h3 id="initial-title">Código inicial</h3>
          <pre><code>${numberedSource(lesson.initial)}</code></pre>
        </section>
        <div class="editor" id="editor" hidden>
          <div class="editor-grid">
            <div class="editor-main">
              <label for="markup">Fragmento HTML</label>
              <textarea name="markup" id="markup" maxlength="12000" spellcheck="false" autocapitalize="off" aria-describedby="editor-hint"></textarea>
              <p class="dim" id="editor-hint">Escreva só o conteúdo que iria dentro de body. Ctrl+Enter ou ⌘+Enter atualiza a prévia.</p>
            </div>
            <div class="editor-main">
              <h3>Prévia isolada</h3>
              <p class="dim">Imagens usam uma ilustração de exemplo. Formulários não são enviados.</p>
              <div id="preview"></div>
            </div>
          </div>
          <div class="action-row">
            <button class="button" id="render" type="button">Atualizar prévia</button>
            <button class="button primary" id="grade" type="button">Conferir regras</button>
            <button class="button" id="copy" type="button" hidden>Copiar HTML</button>
            <button class="button" id="download" type="button">Baixar HTML</button>
            <button class="button" id="reset" type="button">Restaurar início</button>
          </div>
          <p class="status" role="status" id="editor-status"></p>
          <p class="dim" id="draft-status">Os rascunhos ficam neste navegador.</p>
          <details id="outline" class="outline">
            <summary>Estrutura detectada no fragmento</summary>
            <div class="outline-grid">
              <section data-outline="headings"><h3>Títulos <span data-total></span></h3><p>Nenhum título.</p><ul></ul></section>
              <section data-outline="landmarks"><h3>Regiões <span data-total></span></h3><p>Nenhuma região listada.</p><ul></ul></section>
              <section data-outline="controls"><h3>Controles <span data-total></span></h3><p>Nenhum controle.</p><ul></ul></section>
            </div>
          </details>
          <details id="diff">
            <summary>Comparar alterações por linha</summary>
            <div class="action-row diff-options">
              <label>Base de comparação <select><option value="initial">Código inicial</option><option value="solution">Código de referência</option></select></label>
              <label><input type="checkbox" checked> Mostrar só mudanças e contexto</label>
              <button type="button" class="button">Atualizar comparação</button>
            </div>
            <p role="status" data-diff-status></p>
            <pre tabindex="0" aria-label="Linhas da comparação"><code></code></pre>
          </details>
          <dialog id="restore-dialog" aria-labelledby="restore-title">
            <h3 id="restore-title">Restaurar o código inicial?</h3>
            <p>O rascunho e a verificação desta oficina serão apagados.</p>
            <form method="dialog" class="action-row">
              <button class="button" value="cancel" autofocus>Cancelar</button>
              <button class="button primary" value="restore">Restaurar</button>
            </form>
          </dialog>
        </div>
      </div>
      <section class="pane solution" aria-labelledby="solution-title">
        <p class="kicker">04 / Leitura</p>
        <h2 id="solution-title">Uma forma de resolver</h2>
        <details>
          <summary>Revelar código de referência</summary>
          <p>Compare a estrutura do seu fragmento com esta opção. Não é a única resposta possível.</p>
          <pre><code>${numberedSource(lesson.solution)}</code></pre>
        </details>
      </section>
      <nav class="lesson-nav" aria-label="Outras oficinas">
        ${previous ? `<a class="button" href="./${previous.id}.html">Anterior: ${escape(previous.title)}</a>` : '<a class="button" href="../#trilhas">Todas as oficinas</a>'}
        ${next ? `<a class="button" href="./${next.id}.html">Próxima: ${escape(next.title)}</a>` : '<a class="button" href="../#trilhas">Voltar às oficinas</a>'}
      </nav>
    </article>`,
  });
}

export function legacy() {
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Exercícios HTML — CODE</title>
  <link rel="stylesheet" href="./lab/css/base.css">
  <script>location.replace('./' + location.search + location.hash);</script>
</head>
<body>
  <main class="shell moved">
    <p class="kicker">CODE / Endereço anterior</p>
    <h1>Os exercícios mudaram de lugar<em>.</em></h1>
    <p>O rascunho anterior reunia seis documentos e páginas que não existiam. O laboratório reúne exercícios navegáveis, sem apresentar aquele rascunho como um produto.</p>
    <p><a class="button primary" href="./">Abrir laboratório de HTML</a></p>
    <p><a href="./login-demo.html">Abrir o login didático original</a></p>
  </main>
</body>
</html>
`;
}
