(function () {
  const CASES = {
    1: {
      title: "Caso 1 — Rascunho mínimo",
      intro: "Comece um evento só com nome, data e estado. Salve e veja o resumo do rascunho.",
      start: "lista",
      event: emptyEvent(),
      listed: false,
    },
    2: {
      title: "Caso 2 — Aguardando arte",
      intro: "O rascunho já existe sem capa e sem descrição. Abra o resumo, tente publicar e veja o que falta.",
      start: "resumo",
      listed: true,
      event: {
        ...emptyEvent(),
        name: "Circuito das Estações",
        date: "2027-04-18T07:00",
        state: "PE",
        saleStart: "",
        cover: false,
        description: "",
      },
    },
    3: {
      title: "Caso 3 — Aguardando venda",
      intro: "Identidade, página e provas estão prontas. Ainda não há lote. O resumo mostra a pendência de preço.",
      start: "resumo",
      listed: true,
      event: {
        ...emptyEvent(),
        name: "Meia Maratona do Recife",
        date: "2027-06-12T06:00",
        state: "PE",
        saleStart: "2027-03-01T00:00",
        cover: true,
        description: "Prova de 21 km na orla, com largada às 6h.",
        category: "Adulto",
        option: "21 km",
        optionOpen: true,
        lot: false,
      },
    },
    4: {
      title: "Caso 4 — Retomar e publicar",
      intro: "Reabra o rascunho incompleto, complete o que falta, confira o resumo e publique.",
      start: "lista",
      listed: true,
      event: {
        ...emptyEvent(),
        name: "Corrida Kids Boa Viagem",
        date: "2027-05-09T08:00",
        state: "PE",
        saleStart: "",
        cover: false,
        description: "",
        category: "Kids",
        option: "2 km",
        optionOpen: true,
        lot: false,
      },
    },
  };

  function emptyEvent() {
    return {
      name: "",
      date: "",
      state: "",
      saleStart: "",
      cover: false,
      description: "",
      category: "",
      option: "",
      optionOpen: false,
      lot: false,
      questions: false,
      kit: false,
      published: false,
    };
  }

  const caseId = Number(document.body.dataset.caso || "1");
  const config = CASES[caseId] || CASES[1];
  const state = {
    screen: config.start,
    listed: config.listed,
    event: { ...config.event },
  };

  const app = document.getElementById("app");
  const toastEl = document.getElementById("toast");

  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  function draftReady() {
    return Boolean(state.event.name.trim() && state.event.date && state.event.state);
  }

  function pageReady() {
    return Boolean(state.event.cover && state.event.description.trim() && state.event.saleStart);
  }

  function racesReady() {
    return Boolean(state.event.category && state.event.option && state.event.optionOpen);
  }

  function publishIssues() {
    const issues = [];
    if (!state.event.name.trim()) issues.push({ text: "Informe o nome do evento.", go: "identidade" });
    if (!state.event.date) issues.push({ text: "Informe a data da prova.", go: "identidade" });
    if (!state.event.state) issues.push({ text: "Informe o estado.", go: "identidade" });
    if (!state.event.saleStart) issues.push({ text: "Informe quando o evento aparece para venda.", go: "pagina" });
    if (!state.event.cover) issues.push({ text: "Envie a capa 4:5.", go: "pagina" });
    if (!state.event.description.trim()) issues.push({ text: "Preencha a descrição.", go: "pagina" });
    if (!state.event.category || !state.event.option) {
      issues.push({ text: "Cadastre pelo menos uma categoria com opção de inscrição.", go: "provas" });
    } else if (!state.event.optionOpen) {
      issues.push({ text: "A opção de inscrição ainda está em rascunho.", go: "provas" });
    }
    if (state.event.option && !state.event.lot) {
      issues.push({ text: "A opção precisa de pelo menos um lote de preço.", go: "precos" });
    }
    return issues;
  }

  function setScreen(screen) {
    state.screen = screen;
    render();
    window.scrollTo(0, 0);
  }

  function saveDraft(nextScreen) {
    if (!draftReady()) {
      toast("Para salvar o rascunho, informe nome, data da prova e estado.");
      return false;
    }
    state.listed = true;
    toast("Rascunho salvo no servidor. O evento continua privado.");
    if (nextScreen) setScreen(nextScreen);
    else render();
    return true;
  }

  function shell(title, body) {
    return (
      '<div class="demo-banner"><span>' +
      config.title +
      " · " +
      config.intro +
      '</span><a href="../index.html?v=4">Voltar ao relatório</a></div>' +
      '<header class="topbar"><div><p class="kicker">Painel da empresa · Eventos</p><h1>' +
      title +
      "</h1></div><div class=\"pill\">" +
      (state.event.published ? "Publicado" : "Rascunho") +
      "</div></header>" +
      body
    );
  }

  function renderLista() {
    const rows = [];
    if (state.listed && state.event.name) {
      rows.push(
        "<tr><td>" +
          state.event.name +
          "</td><td>" +
          (state.event.published
            ? '<span class="tag tag-ok">Publicado</span>'
            : '<span class="tag tag-draft">Rascunho</span>') +
          '</td><td><button class="btn btn-ghost" data-go="resumo">Abrir</button></td></tr>'
      );
    }
    rows.push(
      '<tr><td>Night Run Boa Viagem</td><td><span class="tag tag-ok">Publicado</span></td><td></td></tr>'
    );
    return shell(
      "Eventos",
      '<section class="card"><div class="btn-row" style="margin-top:0;margin-bottom:14px;"><button class="btn btn-primary" data-go="abertura">Novo evento</button></div>' +
        '<table class="event-table"><thead><tr><th>Nome</th><th>Status</th><th></th></tr></thead><tbody>' +
        rows.join("") +
        "</tbody></table></section>"
    );
  }

  function renderAbertura() {
    return shell(
      "Criar evento",
      '<section class="card"><h2>Monte a prova no seu ritmo</h2>' +
        '<p class="lead">Criar e publicar são ações diferentes. O rascunho fica privado até a publicação.</p>' +
        '<div class="stack"><div class="grid-2"><div class="stat"><strong>Tenha em mãos agora</strong><span>Nome, data da prova e estado.</span></div>' +
        '<div class="stat"><strong>Pode completar depois</strong><span>Capa, descrição, modalidades, kit, perguntas e lotes.</span></div></div>' +
        '<div class="okbox">O progresso é salvo no servidor. Você pode sair e retomar neste painel.</div></div>' +
        '<div class="actions-bar"><button class="btn btn-ghost" data-go="lista">Voltar para listagem</button>' +
        '<button class="btn btn-primary" data-go="minimo">Começar pelos dados mínimos</button></div></section>'
    );
  }

  function renderMinimo() {
    const e = state.event;
    return shell(
      "Dados mínimos",
      '<section class="card"><h2>Identidade da prova</h2>' +
        '<p class="lead">Estes três dados criam o rascunho. Os demais campos da etapa atual continuam disponíveis e podem ficar para depois.</p>' +
        '<div class="form-grid">' +
        field("name", "Nome do evento", e.name, true) +
        field("date", "Data e hora do evento", e.date, true, "datetime-local") +
        selectState(e.state) +
        field("saleStart", "Quando o evento aparece para venda", e.saleStart, false, "datetime-local") +
        "</div>" +
        '<div class="note">Capa, descrição, galeria e regulamento ficam na página pública. Não bloqueiam este salvamento.</div>' +
        '<div class="actions-bar"><button class="btn btn-ghost" data-go="abertura">Voltar</button>' +
        '<div class="btn-row" style="margin:0;"><button class="btn btn-ghost" data-action="save-exit">Salvar e sair</button>' +
        '<button class="btn btn-primary" data-action="save-panel">Salvar rascunho</button></div></div></section>'
    );
  }

  function field(name, label, value, required, type) {
    return (
      '<div class="field"><label>' +
      label +
      (required ? ' <span class="req">*</span>' : ' <span class="opt">(opcional agora)</span>') +
      '</label><input data-field="' +
      name +
      '" type="' +
      (type || "text") +
      '" value="' +
      escapeAttr(value) +
      '"></div>'
    );
  }

  function selectState(value) {
    const opts = ["", "PE", "PB", "AL", "RN", "BA", "SP"]
      .map(function (uf) {
        return (
          '<option value="' +
          uf +
          '"' +
          (uf === value ? " selected" : "") +
          ">" +
          (uf || "Selecione") +
          "</option>"
        );
      })
      .join("");
    return (
      '<div class="field"><label>Estado <span class="req">*</span></label><select data-field="state">' +
      opts +
      "</select></div>"
    );
  }

  function escapeAttr(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function displayValue(value) {
    const text = String(value || "").trim();
    return text ? escapeHtml(text) : '<span class="empty">Não informado</span>';
  }

  function formatDateTime(value) {
    if (!value) return "";
    const parts = String(value).split("T");
    const date = parts[0] || "";
    const time = (parts[1] || "").slice(0, 5);
    const bits = date.split("-");
    if (bits.length !== 3) return value;
    return bits[2] + "/" + bits[1] + "/" + bits[0] + (time ? ", " + time : "");
  }

  function summaryRow(label, valueHtml) {
    return (
      '<div class="summary-row"><span class="summary-label">' +
      label +
      '</span><span class="summary-value">' +
      valueHtml +
      "</span></div>"
    );
  }

  function summaryBlock(title, statusHtml, go, rowsHtml, locked) {
    return (
      '<article class="summary-block' +
      (locked ? " locked" : "") +
      '"><div class="summary-head"><div><h3>' +
      title +
      "</h3>" +
      statusHtml +
      '</div><button class="btn btn-ghost" data-go="' +
      go +
      '"' +
      (locked ? " disabled" : "") +
      ">Alterar</button></div>" +
      (locked
        ? '<p class="summary-lock">Salve uma opção de inscrição antes de abrir este bloco.</p>'
        : '<div class="summary-rows">' + rowsHtml + "</div>") +
      "</article>"
    );
  }

  function blockStatus(done, optional) {
    if (optional) return '<span class="tag tag-opt">Opcional</span>';
    return done
      ? '<span class="tag tag-ok">Pronto</span>'
      : '<span class="tag tag-pending">Pendente</span>';
  }

  function renderResumo() {
    const e = state.event;
    const issues = publishIssues();
    const locked = !e.option;
    const issueHtml = issues.length
      ? '<div class="note"><strong>Ainda não é possível publicar:</strong><ul>' +
        issues.map(function (i) { return "<li>" + i.text + "</li>"; }).join("") +
        "</ul></div>"
      : '<div class="okbox">O evento cumpre o mínimo operacional. Publicar coloca a prova na vitrine conforme a data de venda.</div>';

    return shell(
      e.name || "Resumo do evento",
      '<section class="card"><h2>Resumo do evento</h2>' +
        '<p class="lead">Confira o que já foi informado. Para mudar um dado, use Alterar no bloco correspondente. O evento só vai ao ar depois de publicar.</p>' +
        '<div class="stack">' +
        summaryBlock(
          "Identidade e local",
          blockStatus(draftReady()),
          "identidade",
          summaryRow("Nome do evento", displayValue(e.name)) +
            summaryRow("Data e hora", displayValue(formatDateTime(e.date))) +
            summaryRow("Estado", displayValue(e.state)) +
            summaryRow("Local", "A confirmar")
        ) +
        summaryBlock(
          "Página pública",
          blockStatus(pageReady()),
          "pagina",
          summaryRow("Quando aparece para venda", displayValue(formatDateTime(e.saleStart))) +
            summaryRow("Capa 4:5", e.cover ? "Capa fictícia 4:5 anexada" : '<span class="empty">Não informado</span>') +
            summaryRow("Descrição", displayValue(e.description)) +
            summaryRow("Regulamento", '<span class="empty">Não informado</span>')
        ) +
        summaryBlock(
          "Provas e inscrições",
          blockStatus(racesReady()),
          "provas",
          summaryRow("Categoria", displayValue(e.category)) +
            summaryRow("Opção de inscrição", displayValue(e.option)) +
            summaryRow(
              "Status da opção",
              e.option ? (e.optionOpen ? "Aberto" : "Rascunho") : '<span class="empty">Não informado</span>'
            )
        ) +
        summaryBlock(
          "Perguntas aos atletas",
          blockStatus(true, true),
          "perguntas",
          summaryRow("Questionário", e.questions ? "Modelo padrão" : '<span class="empty">Não informado</span>'),
          locked
        ) +
        summaryBlock(
          "Produtos do kit",
          blockStatus(true, true),
          "kit",
          summaryRow("Kit", e.kit ? "Camiseta fictícia" : '<span class="empty">Não informado</span>'),
          locked
        ) +
        summaryBlock(
          "Preços e lotes",
          blockStatus(Boolean(e.lot)),
          "precos",
          summaryRow(
            "Lote",
            e.lot
              ? "1º lote fictício para " + escapeHtml(e.option) + " · R$ 120,00"
              : '<span class="empty">Não informado</span>'
          ),
          locked
        ) +
        issueHtml +
        "</div>" +
        '<div class="actions-bar"><button class="btn btn-ghost" data-action="keep-draft">Manter como rascunho</button>' +
        '<button class="btn btn-primary" data-action="publish">Publicar evento</button></div></section>'
    );
  }

  function renderIdentidade() {
    const e = state.event;
    return shell(
      "Identidade e local",
      '<section class="card"><div class="form-grid">' +
        field("name", "Nome do evento", e.name, true) +
        field("date", "Data e hora do evento", e.date, true, "datetime-local") +
        selectState(e.state) +
        '<div class="field"><label>Local <span class="opt">(opcional)</span></label><input value="A confirmar" disabled></div>' +
        "</div>" +
        sectionActions() +
        "</section>"
    );
  }

  function renderPagina() {
    const e = state.event;
    return shell(
      "Página pública",
      '<section class="card"><div class="form-grid">' +
        field("saleStart", "Quando o evento aparece para venda", e.saleStart, false, "datetime-local") +
        '<div class="field"><label>Capa 4:5 <span class="opt">(obrigatória só para publicar)</span></label>' +
        '<div class="cover-box' +
        (e.cover ? " filled" : "") +
        '" id="coverBox">' +
        (e.cover ? "Capa fictícia 4:5 anexada" : "Nenhuma capa enviada") +
        '</div><button class="btn btn-ghost" data-action="toggle-cover" type="button">' +
        (e.cover ? "Remover capa" : "Simular envio da capa") +
        "</button></div>" +
        '<div class="field full"><label>Descrição <span class="opt">(obrigatória só para publicar)</span></label>' +
        '<textarea data-field="description">' +
        escapeAttr(e.description) +
        "</textarea></div>" +
        '<div class="field full"><label>Regulamento <span class="opt">(opcional)</span></label><input disabled value="PDF, DOC ou DOCX até 5 MB"></div>' +
        "</div>" +
        sectionActions() +
        "</section>"
    );
  }

  function renderProvas() {
    const e = state.event;
    return shell(
      "Provas e inscrições",
      '<section class="card"><p class="lead">No rascunho, esta área pode ficar vazia. Se preencher, use os mesmos campos de hoje.</p>' +
        '<div class="form-grid">' +
        field("category", "Nome da categoria", e.category, false) +
        field("option", "Opção de inscrição", e.option, false) +
        '<div class="field"><label>Status da opção</label><select data-field="optionOpen">' +
        '<option value="0"' +
        (!e.optionOpen ? " selected" : "") +
        ">Rascunho</option>" +
        '<option value="1"' +
        (e.optionOpen ? " selected" : "") +
        ">Aberto</option></select></div>" +
        '<div class="field"><label>Valor de referência (R$) <span class="opt">(opcional no rascunho)</span></label><input value="120,00" disabled></div>' +
        "</div>" +
        sectionActions() +
        "</section>"
    );
  }

  function renderPerguntas() {
    return shell(
      "Perguntas aos atletas",
      '<section class="card"><p class="lead">Etapa opcional, inclusive para publicar. O modelo padrão continua disponível.</p>' +
        '<label><input type="checkbox" data-field="questions"' +
        (state.event.questions ? " checked" : "") +
        "> Usar o modelo padrão de perguntas</label>" +
        sectionActions() +
        "</section>"
    );
  }

  function renderKit() {
    return shell(
      "Produtos do kit",
      '<section class="card"><p class="lead">Etapa opcional. Sem produto, a inscrição segue normalmente.</p>' +
        '<label><input type="checkbox" data-field="kit"' +
        (state.event.kit ? " checked" : "") +
        "> Incluir camiseta fictícia no kit</label>" +
        sectionActions() +
        "</section>"
    );
  }

  function renderPrecos() {
    return shell(
      "Preços e lotes",
      '<section class="card"><p class="lead">O lote deixa de ser obrigatório para manter o rascunho. Continua obrigatório para publicar.</p>' +
        (state.event.option
          ? '<label><input type="checkbox" data-field="lot"' +
            (state.event.lot ? " checked" : "") +
            "> Cadastrar 1º lote fictício para " +
            state.event.option +
            "</label>"
          : '<div class="note">Salve uma opção de inscrição antes de criar lote.</div>') +
        sectionActions() +
        "</section>"
    );
  }

  function renderPublicado() {
    return shell(
      "Evento publicado",
      '<section class="card"><h2>' +
        state.event.name +
        " está no ar</h2>" +
        '<p class="lead">A inscrição pública segue a data de venda e o lote vigente. Você pode voltar à lista ou reabrir o resumo.</p>' +
        '<div class="actions-bar"><button class="btn btn-ghost" data-go="lista">Voltar para listagem</button>' +
        '<button class="btn btn-ghost" data-go="resumo">Ver resumo</button>' +
        '<a class="btn btn-primary" href="../index.html?v=4">Voltar ao relatório</a></div></section>'
    );
  }

  function sectionActions() {
    return (
      '<div class="actions-bar"><button class="btn btn-ghost" data-go="resumo">Voltar ao resumo</button><div class="btn-row" style="margin:0;">' +
      '<button class="btn btn-ghost" data-action="save-exit">Salvar e sair</button>' +
      '<button class="btn btn-primary" data-action="save-panel">Salvar</button></div></div>'
    );
  }

  function render() {
    const map = {
      lista: renderLista,
      abertura: renderAbertura,
      minimo: renderMinimo,
      resumo: renderResumo,
      painel: renderResumo,
      identidade: renderIdentidade,
      pagina: renderPagina,
      provas: renderProvas,
      perguntas: renderPerguntas,
      kit: renderKit,
      precos: renderPrecos,
      revisao: renderResumo,
      publicado: renderPublicado,
    };
    app.innerHTML = (map[state.screen] || renderLista)();
  }

  function readFields() {
    app.querySelectorAll("[data-field]").forEach(function (el) {
      const key = el.getAttribute("data-field");
      if (el.type === "checkbox") {
        state.event[key] = el.checked;
      } else if (key === "optionOpen") {
        state.event.optionOpen = el.value === "1";
      } else {
        state.event[key] = el.value;
      }
    });
  }

  app.addEventListener("click", function (ev) {
    const go = ev.target.closest("[data-go]");
    const action = ev.target.closest("[data-action]");
    if (go) {
      readFields();
      const target = go.getAttribute("data-go");
      if ((target === "perguntas" || target === "kit" || target === "precos") && !state.event.option) {
        toast("Salve uma opção de inscrição antes de abrir este bloco.");
        return;
      }
      setScreen(target === "painel" || target === "revisao" ? "resumo" : target);
      return;
    }
    if (!action) return;
    readFields();
    const name = action.getAttribute("data-action");
    if (name === "save-panel") saveDraft("resumo");
    if (name === "save-exit") {
      if (saveDraft()) setScreen("lista");
    }
    if (name === "toggle-cover") {
      state.event.cover = !state.event.cover;
      render();
    }
    if (name === "keep-draft") {
      if (saveDraft()) setScreen("lista");
    }
    if (name === "publish") {
      const issues = publishIssues();
      if (issues.length) {
        toast("Publicação bloqueada. Veja o que falta no resumo.");
        render();
        return;
      }
      state.event.published = true;
      state.listed = true;
      setScreen("publicado");
    }
  });

  app.addEventListener("change", function () {
    readFields();
  });

  render();
})();
