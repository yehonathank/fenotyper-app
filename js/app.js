/* Fenotyper frontend. After SMART sign-in the app reads FHIR R4 from the
   authorized server, loads example C, and checks it with Condition searches. */
(function () {
  var STORAGE_PREFIX = "fenotyper.workspace.v13.";
  var EXAMPLES_ROOT = "./examples/";
  var LOG_PREFIX = "fenotyper.logs.v3.";
  var PAGES_EXAMPLE_KEY = "C_broad_prediabetes";
  var LAUNCH_PAGE = "./launch.html";
  var PREDIABETES = "714628002";
  var TYPE_2_DIABETES = "44054006";

  var state = {
    page: "about",
    selected: {
      authoring: "",
      patients: "",
      codesystems: ""
    },
    openPatients: {},
    openPatientGroups: {
      match: true,
      other: true
    },
    appliedDefinition: null,
    unseenPages: {
      patients: false,
      logs: false
    },
    authoring: [],
    patients: [],
    codesystems: []
  };

  var els = {};
  var pendingDefinitionDelete = "";
  var fhirClient = null;
  var fhirServerInfo = null;
  var fhirServerError = "";
  var fhirServerLoading = false;
  var fhirServerNameLoading = false;
  var fhirServerNameAttempted = false;
  var fhirProof = null;
  var patientsLoading = false;
  var patientsError = "";
  var patientsEvaluating = false;
  var chartCache = {};
  var examplesError = "";
  var sessionLogs = [];

  document.addEventListener("DOMContentLoaded", start);

  function start() {
    cacheEls();
    requireSmartSession().then(function (client) {
      if (!client) return;
      fhirClient = client;
      seedWorkspace();
      restoreWorkspace();
      restoreLogs();
      bindWorkspace();
      bindForm();
      loadExistingExamples().then(function () {
        renderWorkspace();
        showSignedInApp(client);
        loadPatients();
      }).catch(function (error) {
        examplesError = (error && error.message) || "Could not load the example C definition.";
        renderWorkspace();
        showSignedInApp(client);
        loadPatients();
      });
    });
  }

  function cacheEls() {
    els.trio = document.getElementById("trio");
    els.pageSwitch = document.getElementById("page-switch");
    els.form = document.getElementById("author-form");
    els.markdown = document.getElementById("query-markdown");
    els.markdownView = document.getElementById("query-markdown-view");
    els.mdModeReadable = document.getElementById("md-mode-readable");
    els.mdModeSource = document.getElementById("md-mode-source");
    els.fhirQueryPanel = document.getElementById("fhir-query-panel");
    els.fhirQuery = document.getElementById("query-fhir");
    els.pythonPath = document.getElementById("python-path");
    els.pythonQuery = document.getElementById("query-python");
    els.status = document.getElementById("form-status");
    els.identity = document.getElementById("identity");
    els.signOut = document.getElementById("sign-out");
    els.userMenuBtn = document.getElementById("user-menu-btn");
    els.userMenuDropdown = document.getElementById("user-menu-dropdown");
    els.authoringList = document.getElementById("authoring-list");
    els.patientsPanel = document.getElementById("panel-patients");
    els.authoringCount = document.getElementById("authoring-count");
    els.patientsCount = document.getElementById("patients-count");
    els.codesystemsCount = document.getElementById("codesystems-count");
    els.fhirserverCount = document.getElementById("fhirserver-count");
    els.patientsBody = document.getElementById("patients-body");
    els.patientsNote = document.getElementById("patients-note");
    els.codesystemsBody = document.getElementById("codesystems-body");
    els.fhirserverBody = document.getElementById("fhirserver-body");
    els.logsBody = document.getElementById("logs-body");
    els.authoringEmpty = document.getElementById("authoring-empty");
    els.deleteDefinition = document.getElementById("delete-definition");
    els.definitionDeleteDialog = document.getElementById("definition-delete-dialog");
    els.definitionDeleteMessage = document.getElementById("definition-delete-message");
    els.comingSoonDialog = document.getElementById("coming-soon-dialog");
    els.authoringAdd = document.getElementById("authoring-add");
  }

  function seedWorkspace() {
    state.authoring = [];
    state.selected.authoring = "";
    state.appliedDefinition = null;

    state.patients = [];
    state.selected.patients = "";

    state.codesystems = clone((window.FENOTYPER_EXAMPLES || {}).codesystems || []);
    if (state.codesystems[0]) state.selected.codesystems = state.codesystems[0].key;
  }

  function storageKey() {
    return STORAGE_PREFIX + fhirServerUrl();
  }

  function logKey() {
    return LOG_PREFIX + fhirServerUrl();
  }

  function bindWorkspace() {
    els.authoringAdd.addEventListener("click", function () {
      if (!els.comingSoonDialog) return;
      els.comingSoonDialog.showModal();
      els.comingSoonDialog.focus();
    });
    els.comingSoonDialog.addEventListener("click", function (event) {
      var rect = els.comingSoonDialog.getBoundingClientRect();
      var inside = event.clientX >= rect.left && event.clientX <= rect.right
        && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) els.comingSoonDialog.close();
    });
    els.definitionDeleteDialog.addEventListener("close", function () {
      if (els.definitionDeleteDialog.returnValue === "delete") deletePendingDefinition();
      pendingDefinitionDelete = "";
    });

    els.pageSwitch.querySelectorAll(".page-switch-btn").forEach(function (button) {
      button.addEventListener("click", function () {
        showPage(button.dataset.page);
      });
    });

    var aboutOpenAuthoring = document.getElementById("about-open-authoring");
    if (aboutOpenAuthoring) {
      aboutOpenAuthoring.addEventListener("click", function () {
        showPage("authoring");
      });
    }

    var brandHome = document.getElementById("brand-home");
    if (brandHome) {
      brandHome.addEventListener("click", function () {
        showPage("authoring");
      });
    }

    document.querySelectorAll(".list-toggle").forEach(function (button) {
      button.addEventListener("click", function () {
        toggleList(button);
      });
    });
  }

  function bindForm() {
    els.markdown.addEventListener("input", function () {
      if (!readFormIntoState()) return;
      persistWorkspace();
      refreshAuthoringLabel();
      renderMarkdownView();
      renderQueryPanel();
    });
    els.mdModeReadable.addEventListener("click", function () {
      setMarkdownMode("readable");
    });
    els.mdModeSource.addEventListener("click", function () {
      setMarkdownMode("source");
    });
    document.getElementById("apply-definition").addEventListener("click", applyReadyDefinition);

    els.form.addEventListener("submit", function (event) {
      event.preventDefault();
      var item = currentAuthoring();
      if (!item) return;
      readFormIntoState();
      persistWorkspace();
      renderAuthoringList();
      setStatus("Markdown draft saved in this browser.", "ok");
    });

    document.getElementById("reset-form").addEventListener("click", function () {
      var item = currentAuthoring();
      if (!item) return;
      if (item.example) {
        item.markdown = item.originalMarkdown || item.markdown;
      } else {
        var blank = findTemplate("blank");
        item.markdown = blank.markdown;
        item.label = "Blank Case";
      }
      persistWorkspace();
      renderAuthoring();
      renderAuthoringList();
      setStatus("Draft cleared.", "ok");
    });

    els.deleteDefinition.addEventListener("click", function () {
      var item = currentAuthoring();
      if (item) askDeleteDefinition(item);
    });

    els.signOut.addEventListener("click", function (event) {
      event.preventDefault();
      sessionStorage.clear();
      location.href = LAUNCH_PAGE;
    });

    els.userMenuBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      setUserMenuOpen(els.userMenuDropdown.hidden);
    });

    document.addEventListener("click", function () {
      setUserMenuOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setUserMenuOpen(false);
    });
  }

  function setUserMenuOpen(open) {
    if (!els.userMenuBtn || !els.userMenuDropdown) return;
    els.userMenuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    els.userMenuDropdown.hidden = !open;
  }

  function renderWorkspace() {
    renderPageCounts();
    renderAuthoringList();
    renderAuthoring();
    renderPatients();
    renderCodeSystems();
    renderFhirServer();
    renderLogs();
    renderPage();
    markPageSeen(state.page);
  }

  function renderPageCounts() {
    syncTitleDropdown("panel-authoring", state.authoring.length);
    syncTitleDropdown("panel-patients", state.patients.length);
    syncTitleDropdown("panel-codesystems", state.codesystems.length);
    syncTitleDropdown("panel-fhirserver", fhirClient ? 1 : 0);
  }

  function syncTitleDropdown(panelId, count) {
    var panel = document.getElementById(panelId);
    if (!panel) return;
    var countEl = panel.querySelector(".work-title .list-count");
    var toggle = panel.querySelector(".work-title .list-toggle");
    var many = count >= 2;
    if (countEl) {
      countEl.textContent = String(count);
      countEl.hidden = !many;
    }
    if (!toggle) return;
    var body = document.getElementById(toggle.getAttribute("aria-controls"));
    toggle.hidden = !many;
    if (!many) {
      toggle.setAttribute("aria-expanded", "false");
      panel.classList.remove("is-list-open");
      if (body) body.hidden = panelId === "panel-authoring";
      return;
    }
    if (toggle.getAttribute("data-defaulted") !== "true") {
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("data-defaulted", "true");
      toggle.setAttribute("aria-label", "Hide existing definitions");
      panel.classList.add("is-list-open");
    }
    if (body) body.hidden = toggle.getAttribute("aria-expanded") !== "true";
  }

  function renderAuthoringList() {
    els.authoringList.textContent = "";
    state.authoring.forEach(function (row) {
      var wrap = document.createElement("div");
      wrap.className = "item-row";

      var button = document.createElement("button");
      button.type = "button";
      button.className = "item-choice" + (row.key === state.selected.authoring ? " is-selected" : "");
      button.textContent = row.label;
      button.addEventListener("click", function () {
        saveCurrentAuthoring();
        state.selected.authoring = row.key;
        renderAuthoringList();
        renderAuthoring();
        persistWorkspace();
      });

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "item-delete";
      remove.setAttribute("aria-label", "Delete " + row.label);
      remove.textContent = "×";
      remove.addEventListener("click", function (event) {
        event.stopPropagation();
        askDeleteDefinition(row);
      });

      wrap.appendChild(button);
      wrap.appendChild(remove);
      els.authoringList.appendChild(wrap);
    });
  }

  function toggleList(button) {
    var open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.setAttribute("data-defaulted", "true");
    if (button.getAttribute("aria-controls") === "authoring-list") {
      button.setAttribute("aria-label", open ? "Hide existing definitions" : "Show existing definitions");
    }
    var panel = button.closest(".work-panel");
    var body = document.getElementById(button.getAttribute("aria-controls"));
    if (panel) panel.classList.toggle("is-list-open", open);
    if (body) body.hidden = !open;
  }

  function showPage(page) {
    if (!isWorkspacePage(page)) return;
    if (state.page === "authoring") saveCurrentAuthoring();
    state.page = page;
    markPageSeen(page);
    persistWorkspace();
    renderPage();
  }

  function renderPage() {
    var page = state.page || "about";
    state.page = page;
    document.querySelectorAll(".work-panel").forEach(function (panel) {
      var active = panel.dataset.panel === page;
      panel.hidden = !active;
      panel.classList.toggle("is-full", active);
    });
    els.pageSwitch.querySelectorAll(".page-switch-btn").forEach(function (button) {
      if (button.dataset.page === page) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    renderPageDots();
  }

  function markPageUnseen(page) {
    if (page !== "patients" && page !== "logs") return;
    if (state.page === page) return;
    if (!state.unseenPages) state.unseenPages = { patients: false, logs: false };
    if (state.unseenPages[page]) {
      renderPageDots();
      return;
    }
    state.unseenPages[page] = true;
    persistWorkspace();
    renderPageDots();
  }

  function markPageSeen(page) {
    if (!state.unseenPages || !state.unseenPages[page]) return;
    state.unseenPages[page] = false;
    persistWorkspace();
    renderPageDots();
  }

  function renderPageDots() {
    if (!els.pageSwitch) return;
    els.pageSwitch.querySelectorAll(".page-switch-btn").forEach(function (button) {
      var page = button.dataset.page;
      var unseen = !!(state.unseenPages && state.unseenPages[page]);
      var dot = button.querySelector(".page-unseen-dot");
      var note = button.querySelector(".page-unseen-note");
      if (dot) dot.hidden = !unseen;
      if (note) note.hidden = !unseen;
    });
  }

  function currentAuthoring() {
    return state.authoring.filter(function (item) {
      return item.key === state.selected.authoring;
    })[0] || state.authoring[0] || null;
  }

  function currentPatient() {
    return state.patients.filter(function (item) {
      return item.key === state.selected.patients;
    })[0] || null;
  }

  function saveCurrentAuthoring() {
    if (!state.authoring.length) return;
    readFormIntoState();
  }

  function refreshAuthoringLabel() {
    var item = currentAuthoring();
    if (!item) return;
    if (!item.example) item.label = markdownLabel(item.markdown) || item.label;
    renderAuthoringList();
  }

  function renderAuthoring() {
    var item = currentAuthoring();
    els.form.hidden = !item;
    els.authoringEmpty.hidden = Boolean(item);
    if (!item) {
      var emptyText = els.authoringEmpty.querySelector("p");
      if (emptyText) {
        emptyText.textContent = examplesError || "Open C — Prediabetes without type 2 diabetes.";
        emptyText.className = examplesError ? "error-text" : "";
      }
      return;
    }
    els.markdown.value = item.markdown || "";
    renderMarkdownView();
    renderQueryPanel();
  }

  function renderMarkdownView() {
    var renderer = window.FENOTYPER_MARKDOWN;
    var item = currentAuthoring();
    var base = item && item.markdownPath ? item.markdownPath.replace(/[^/]+$/, "") : "";
    els.markdownView.innerHTML = renderer ? renderer.render(els.markdown.value, { base: base }) : "";
  }

  function patientIdentifierValues(patient) {
    var values = [];
    if (patient && patient.id) values.push(String(patient.id));
    ((patient && patient.identifier) || []).forEach(function (ident) {
      if (ident && ident.value) values.push(String(ident.value));
    });
    return values;
  }

  function setMarkdownMode(mode) {
    var source = mode === "source";
    els.markdown.hidden = !source;
    els.markdownView.hidden = source;
    els.mdModeSource.setAttribute("aria-pressed", source ? "true" : "false");
    els.mdModeReadable.setAttribute("aria-pressed", source ? "false" : "true");
    if (source) els.markdown.focus();
    else renderMarkdownView();
  }

  function renderQueryPanel() {
    var item = currentAuthoring();
    els.fhirQueryPanel.hidden = !item;
    els.fhirQuery.textContent = item ? sandboxFhirQueryText() : "";
    els.pythonPath.textContent = item && item.pythonPath ? item.pythonPath : "";
    els.pythonQuery.textContent = item ? (item.casePython || "") : "";
  }

  function sandboxFhirQueryText() {
    return [
      "GET Condition?code=" + PREDIABETES,
      "GET Condition?code=" + TYPE_2_DIABETES
    ].join("\n");
  }

  function readFormIntoState() {
    var item = currentAuthoring();
    if (!item) return false;
    item.markdown = els.markdown.value;
    if (!item.example && markdownLabel(item.markdown)) item.label = markdownLabel(item.markdown);
    return true;
  }

  function markdownLabel(markdown) {
    var match = String(markdown || "").match(/^\|\s*`name`\s*\|\s*1\.\.1\s*\|\s*(.+?)\s*\|/m);
    if (match && match[1] && match[1].indexOf("TBD") === -1) return match[1].trim();
    var queryTitle = String(markdown || "").match(/^#\s+FenotyperQuery\s+[—-]\s+(.+)$/m);
    if (queryTitle) return queryTitle[1].trim();
    var heading = String(markdown || "").match(/^#\s+(.+)$/m);
    return heading ? heading[1].trim() : "";
  }

  function validateDefinition(item) {
    var markdown = String((item && item.markdown) || "").trim();
    if (!markdown) return "Write the definition markdown.";
    if (!isPagesPrediabetesDemo(item)) {
      return "Apply on this sandbox demo works for C — Prediabetes without type 2 diabetes.";
    }
    return "";
  }

  function renderPatients() {
    renderPageCounts();
    els.patientsBody.textContent = "";
    updatePatientsNote();
    if (patientsLoading) {
      els.patientsBody.appendChild(placeholderBlock(
        "",
        "Reading Patient resources from the FHIR server…"
      ));
      return;
    }
    if (patientsError) {
      els.patientsBody.appendChild(placeholderBlock("", patientsError, "error"));
      return;
    }
    if (!state.patients.length) {
      els.patientsBody.appendChild(placeholderBlock(
        "",
        "The FHIR server returned no Patient resources. That does not mean the server has no patients; the search may be empty or unauthorized."
      ));
      return;
    }
    if (state.appliedDefinition && patientsEvaluating) {
      els.patientsBody.appendChild(placeholderBlock(
        "",
        "Evaluating Prediabetes without type 2 diabetes from FHIR Condition reads…"
      ));
      return;
    }
    if (!state.appliedDefinition) {
      state.patients.forEach(function (item) {
        els.patientsBody.appendChild(patientBanner(item));
      });
      return;
    }

    var matched = [];
    var other = [];
    state.patients.forEach(function (item) {
      if (item.caseMatch === true) matched.push(item);
      else other.push(item);
    });
    els.patientsBody.appendChild(patientGroupDropdown("match", "Match", matched));
    els.patientsBody.appendChild(patientGroupDropdown("other", "Non-match", other));
  }

  function updatePatientsNote() {
    if (!els.patientsNote) return;
    els.patientsNote.className = "lede";
    if (!state.appliedDefinition) {
      els.patientsNote.textContent = "No definition is applied. Patient records load from the signed-in FHIR server after SMART authorization.";
      return;
    }
    els.patientsNote.textContent = "Applied definition: " + (state.appliedDefinition.label || "Untitled Case") + ". Patients are split into Match and Non-match.";
  }

  function patientGroupDropdown(kind, title, rows) {
    var open = state.openPatientGroups[kind] !== false;
    var section = document.createElement("section");
    section.className = "patient-group";

    var row = document.createElement("div");
    row.className = "list-row";
    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "list-toggle";
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", (open ? "Hide " : "Show ") + title + " patients");
    toggle.addEventListener("click", function () {
      state.openPatientGroups[kind] = !open;
      persistWorkspace();
      renderPatients();
    });
    var triangle = document.createElement("span");
    triangle.className = "list-triangle";
    triangle.setAttribute("aria-hidden", "true");
    toggle.appendChild(triangle);
    var count = document.createElement("span");
    count.className = "patient-group-count";
    count.textContent = title + " " + rows.length;
    row.appendChild(toggle);
    row.appendChild(count);
    section.appendChild(row);

    if (open) {
      var list = document.createElement("div");
      list.className = "patient-group-list";
      if (!rows.length) {
        list.appendChild(placeholderBlock("", "No patients in this group."));
      } else {
        rows.forEach(function (item) {
          list.appendChild(patientBanner(item));
        });
      }
      section.appendChild(list);
    }
    return section;
  }

  function uiIcon(kind) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.classList.add("ui-icon");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    if (kind === "back") {
      path.setAttribute("d", "M15.5 5.5 9 12l6.5 6.5");
    } else {
      path.setAttribute("d", "M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5");
    }
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.8");
    path.setAttribute("stroke-linecap", "square");
    path.setAttribute("stroke-linejoin", "miter");
    svg.appendChild(path);
    return svg;
  }

  function patientBanner(item) {
    var open = Boolean(state.openPatients[item.key]);
    var banner = document.createElement("article");
    banner.className = "patient-banner" + (open ? " is-open" : "");
    banner.dataset.patient = item.key;

    var head = document.createElement("button");
    head.type = "button";
    head.className = "patient-banner-head";
    head.setAttribute("aria-expanded", open ? "true" : "false");
    head.setAttribute("aria-label", (open ? "Exit " : "Expand ") + (item.name || item.label));
    head.addEventListener("click", function () {
      togglePatientBanner(item.key);
    });

    var triangle = document.createElement("span");
    triangle.className = "list-triangle";
    triangle.setAttribute("aria-hidden", "true");

    var text = document.createElement("span");
    text.className = "patient-banner-text";
    var name = document.createElement("strong");
    name.textContent = item.name || item.label;
    var meta = document.createElement("span");
    meta.className = "patient-banner-meta";
    meta.textContent = item.fhirId || "FHIR Patient";
    text.appendChild(name);
    text.appendChild(meta);

    var action = document.createElement("span");
    action.className = "patient-banner-action";
    action.appendChild(uiIcon(open ? "back" : "expand"));

    head.appendChild(triangle);
    head.appendChild(text);
    head.appendChild(action);
    banner.appendChild(head);

    if (open) {
      if (!chartCache[item.key]) loadPatientChart(item.key);
      var body = document.createElement("div");
      body.className = "patient-banner-body";
      body.appendChild(patientChartView(item));
      var exit = document.createElement("button");
      exit.type = "button";
      exit.className = "patient-banner-exit";
      exit.setAttribute("aria-label", "Exit");
      exit.appendChild(uiIcon("back"));
      exit.addEventListener("click", function () {
        togglePatientBanner(item.key, false);
      });
      body.appendChild(exit);
      banner.appendChild(body);
    }

    return banner;
  }

  function askDeleteDefinition(item) {
    pendingDefinitionDelete = item.key;
    els.definitionDeleteMessage.textContent = "Delete " + (markdownLabel(item.markdown) || item.label) + "?";
    els.definitionDeleteDialog.returnValue = "";
    els.definitionDeleteDialog.showModal();
  }

  function deletePendingDefinition() {
    var key = pendingDefinitionDelete;
    if (!key) return;
    if (state.selected.authoring !== key) saveCurrentAuthoring();
    state.authoring = state.authoring.filter(function (item) {
      return item.key !== key;
    });
    if (state.selected.authoring === key) {
      state.selected.authoring = state.authoring[0] ? state.authoring[0].key : "";
    }
    if (state.appliedDefinition && state.appliedDefinition.key === key) {
      state.appliedDefinition = null;
    }
    persistWorkspace();
    renderWorkspace();
    setStatus("Definition deleted.", "ok");
  }

  function togglePatientBanner(key, open) {
    var next = typeof open === "boolean" ? open : !state.openPatients[key];
    if (next) state.openPatients[key] = true;
    else delete state.openPatients[key];
    state.selected.patients = key;
    renderPatients();
    persistWorkspace();
    if (next) loadPatientChart(key);
  }

  function renderCodeSystems() {
    renderPageCounts();
    els.codesystemsBody.textContent = "";
    if (!state.codesystems.length) {
      els.codesystemsBody.appendChild(placeholderBlock(
        "",
        "No code systems are listed yet."
      ));
      return;
    }
    state.codesystems.forEach(function (item) {
      els.codesystemsBody.appendChild(codeSystemRecord(item));
    });
  }

  function patientChartView(item) {
    var wrap = document.createElement("div");
    var chart = chartCache[item.key];
    if (!chart || chart.loading) {
      wrap.appendChild(placeholderBlock("", "Reading this patient's FHIR resources…"));
      return wrap;
    }
    if (chart.error) {
      wrap.appendChild(placeholderBlock("", chart.error, "error"));
      return wrap;
    }

    var highlights = chartHighlights(item, chart);
    wrap.appendChild(recordFacts([
      ["Patient id", item.key],
      ["Name", item.name || "Name not recorded"],
      ["Gender", (chart.patient && chart.patient.gender) || "Not recorded"],
      ["Birth date", (chart.patient && chart.patient.birthDate) || "Not recorded"],
      ["Case match", state.appliedDefinition ? (item.matchDetail || "Checking this chart against example C.") : "No definition applied"]
    ]));
    if (state.appliedDefinition && item.caseMatch != null && chartHasHighlights(highlights)) {
      var note = document.createElement("p");
      note.className = "lede chart-highlight-note";
      note.textContent = item.caseMatch
        ? "Light purple marks the chart parts that matched this definition."
        : "Light red marks the chart parts that excluded this patient from the definition.";
      wrap.appendChild(note);
    }

    wrap.appendChild(resourceSection("Condition", "Condition?patient=" + item.key, chart.conditions, chart.errors.Condition, conditionRow, highlights));
    wrap.appendChild(resourceSection("Observation", "Observation?patient=" + item.key, chart.observations, chart.errors.Observation, observationRow, highlights));
    wrap.appendChild(resourceSection("Encounter", "Encounter?patient=" + item.key, chart.encounters, chart.errors.Encounter, encounterRow, highlights));
    wrap.appendChild(resourceSection("MedicationRequest", "MedicationRequest?patient=" + item.key, chart.medications, chart.errors.MedicationRequest, medicationRow, highlights));
    wrap.appendChild(resourceSection("AllergyIntolerance", "AllergyIntolerance?patient=" + item.key, chart.allergies, chart.errors.AllergyIntolerance, allergyRow, highlights));

    var jsonLabel = document.createElement("p");
    jsonLabel.className = "lede";
    jsonLabel.textContent = "Patient JSON from GET Patient/" + item.key;
    wrap.appendChild(jsonLabel);
    var pre = document.createElement("pre");
    pre.className = "fhir-json";
    pre.textContent = JSON.stringify(chart.patient || { resourceType: "Patient", id: item.key }, null, 2);
    wrap.appendChild(pre);
    return wrap;
  }

  function resourceSection(title, requestPath, rows, error, rowFn, highlights) {
    var section = document.createElement("section");
    var heading = document.createElement("h3");
    heading.textContent = title;
    section.appendChild(heading);
    var note = document.createElement("p");
    note.className = "lede";
    note.textContent = "GET " + requestPath;
    section.appendChild(note);
    if (error) {
      var fail = document.createElement("p");
      fail.className = "lede error-text";
      fail.textContent = title + " could not be read. Missing data is not treated as none.";
      section.appendChild(fail);
      return section;
    }
    if (!rows.length) {
      var empty = document.createElement("p");
      empty.className = "lede";
      empty.textContent = "No " + title + " resources were returned for this patient. That does not establish that the patient has none.";
      section.appendChild(empty);
      return section;
    }
    section.appendChild(recordTable(["Resource", "Detail", "Status"], rows.map(function (resource) {
      return {
        cells: rowFn(resource),
        tone: highlights && highlights.resources[resourceKey(resource)]
      };
    })));
    return section;
  }

  function resourceKey(resource) {
    return (resource && resource.resourceType ? resource.resourceType : "Resource") + "/" + ((resource && resource.id) || "");
  }

  function codingText(concept) {
    if (!concept) return "Not recorded";
    if (concept.text) return concept.text;
    var coding = (concept.coding || [])[0];
    if (!coding) return "Not recorded";
    return (coding.display || coding.code || "Not recorded") + (coding.code && coding.display ? " (" + coding.code + ")" : "");
  }

  function conditionRow(resource) {
    return [
      "Condition/" + (resource.id || ""),
      codingText(resource.code),
      codingText(resource.clinicalStatus) || "Not recorded"
    ];
  }

  function observationRow(resource) {
    var value = "Not recorded";
    if (resource.valueQuantity && resource.valueQuantity.value != null) {
      value = resource.valueQuantity.value + (resource.valueQuantity.unit ? " " + resource.valueQuantity.unit : "");
    } else if (resource.valueCodeableConcept) {
      value = codingText(resource.valueCodeableConcept);
    }
    return [
      "Observation/" + (resource.id || ""),
      codingText(resource.code) + " · " + value,
      resource.status || "Not recorded"
    ];
  }

  function encounterRow(resource) {
    return [
      "Encounter/" + (resource.id || ""),
      codingText(resource.type && resource.type[0]) || resource.class && resource.class.code || "Not recorded",
      resource.status || "Not recorded"
    ];
  }

  function medicationRow(resource) {
    return [
      "MedicationRequest/" + (resource.id || ""),
      codingText(resource.medicationCodeableConcept) || (resource.medicationReference && resource.medicationReference.reference) || "Not recorded",
      resource.status || "Not recorded"
    ];
  }

  function allergyRow(resource) {
    return [
      "AllergyIntolerance/" + (resource.id || ""),
      codingText(resource.code),
      codingText(resource.clinicalStatus) || "Not recorded"
    ];
  }

  function codeSystemRecord(item) {
    var card = document.createElement("article");
    card.className = "card record-card";

    var heading = document.createElement("h2");
    heading.textContent = item.name || item.label;
    card.appendChild(heading);

    card.appendChild(recordFacts([
      ["Title", item.title],
      ["FHIR endpoint", item.fhir],
      ["Canonical URL", item.canonical]
    ]));

    var codesNote = document.createElement("p");
    codesNote.className = "lede";
    codesNote.textContent = "Example C uses these SNOMED CT Condition codes on the signed-in FHIR server.";
    card.appendChild(codesNote);
    card.appendChild(recordTable(
      ["System", "Code", "Display"],
      (item.codes || []).map(function (row) {
        return [row.system, row.code, row.display];
      })
    ));
    return card;
  }

  function recordFacts(rows) {
    var list = document.createElement("dl");
    list.className = "record-facts";
    rows.forEach(function (row) {
      var label = Array.isArray(row) ? row[0] : row.label;
      var value = Array.isArray(row) ? row[1] : row.value;
      var tone = Array.isArray(row) ? "" : row.tone;
      var dt = document.createElement("dt");
      dt.textContent = label;
      var dd = document.createElement("dd");
      dd.textContent = value || "Not recorded";
      if (tone === "match" || tone === "exclude") {
        dt.className = tone === "match" ? "is-match-hit" : "is-exclude-hit";
        dd.className = dt.className;
      }
      list.appendChild(dt);
      list.appendChild(dd);
    });
    return list;
  }

  function recordTable(headers, rows) {
    var table = document.createElement("table");
    table.className = "record-table";
    var thead = document.createElement("thead");
    var headRow = document.createElement("tr");
    headers.forEach(function (header) {
      var th = document.createElement("th");
      th.textContent = header;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = document.createElement("tbody");
    rows.forEach(function (row) {
      var cells = Array.isArray(row) ? row : (row.cells || []);
      var tone = Array.isArray(row) ? "" : row.tone;
      var tr = document.createElement("tr");
      if (tone === "match") tr.className = "is-match-hit";
      if (tone === "exclude") tr.className = "is-exclude-hit";
      cells.forEach(function (value, index) {
        var td = document.createElement("td");
        td.textContent = value || "";
        if (headers[index]) td.setAttribute("data-label", headers[index]);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    return table;
  }

  function placeholderBlock(title, text, kind) {
    var box = document.createElement("div");
    box.className = "placeholder" + (kind === "error" ? " is-error" : "");
    if (title) {
      var heading = document.createElement("h2");
      heading.textContent = title;
      box.appendChild(heading);
    }
    var para = document.createElement("p");
    para.textContent = text;
    box.appendChild(para);
    return box;
  }

  function persistWorkspace() {
    sessionStorage.setItem(storageKey(), JSON.stringify({
      serverUrl: fhirServerUrl(),
      page: state.page,
      selected: state.selected,
      openPatients: state.openPatients,
      openPatientGroups: state.openPatientGroups,
      appliedDefinition: state.appliedDefinition,
      unseenPages: state.unseenPages,
      authoring: state.authoring
    }));
  }

  function persistLogs() {
    sessionStorage.setItem(logKey(), JSON.stringify({
      serverUrl: fhirServerUrl(),
      entries: sessionLogs
    }));
  }

  function restoreLogs() {
    var raw = sessionStorage.getItem(logKey());
    if (!raw) {
      sessionLogs = [];
      return;
    }
    try {
      var saved = JSON.parse(raw);
      var entries = Array.isArray(saved) ? saved : (saved && saved.entries);
      if (!saved || (saved.serverUrl && saved.serverUrl !== fhirServerUrl())) {
        sessionLogs = [];
        sessionStorage.removeItem(logKey());
        return;
      }
      sessionLogs = Array.isArray(entries) ? entries.filter(function (entry) {
        if (!entry) return false;
        if (entry.serverUrl && entry.serverUrl !== fhirServerUrl()) return false;
        return true;
      }) : [];
    } catch (error) {
      sessionLogs = [];
      sessionStorage.removeItem(logKey());
    }
  }

  function fhirRequest(path) {
    if (!fhirClient) return Promise.reject(new Error("FHIR client is not ready."));
    var requestPath;
    try {
      requestPath = sessionFhirPath(path);
    } catch (error) {
      return Promise.reject(error);
    }
    var entry = beginLog(fhirServerUrl() || "FHIR", "GET", displayRequestPath(requestPath));
    return fhirClient.request(requestPath).then(function (resource) {
      endLog(entry, "ok", resource && resource.resourceType ? resource.resourceType : "response");
      return resource;
    }).catch(function (error) {
      endLog(entry, "error", (error && error.message) || "request failed");
      throw error;
    });
  }

  function sessionFhirPath(path) {
    var text = String(path || "");
    if (!/^https?:\/\//i.test(text)) return text;
    if (!fhirUrlBelongsToSession(text)) {
      throw new Error("FHIR pagination pointed at a different server than the SMART session.");
    }
    return text;
  }

  function fhirUrlBelongsToSession(url) {
    var base = String(fhirServerUrl() || "").replace(/\/$/, "");
    if (!base) return false;
    var text = String(url || "");
    return text === base || text.indexOf(base + "/") === 0 || text.indexOf(base + "?") === 0;
  }

  function beginLog(server, method, path) {
    var entry = {
      time: new Date().toISOString(),
      started: Date.now(),
      server: server,
      serverUrl: fhirServerUrl(),
      method: method,
      path: path,
      status: "pending",
      detail: "",
      ms: ""
    };
    sessionLogs.push(entry);
    persistLogs();
    renderLogs();
    return entry;
  }

  function endLog(entry, status, detail) {
    entry.status = status;
    entry.detail = detail || "";
    entry.ms = String(Date.now() - entry.started);
    persistLogs();
    renderLogs();
  }

  function displayRequestPath(value) {
    var text = String(value || "");
    try {
      if (/^https?:\/\//i.test(text)) {
        var url = new URL(text);
        text = url.pathname + url.search;
      }
    } catch (error) {
      text = String(value || "");
    }
    if (text.indexOf("_getpages=") !== -1) {
      var offset = (text.match(/_getpagesoffset=(\d+)/) || [])[1];
      return offset ? "Patient?_getpagesoffset=" + offset : "Patient?_getpages";
    }
    return text;
  }

  function renderLogs() {
    if (!els.logsBody) return;
    var scroller = document.getElementById("panel-logs");
    var stick = !scroller || scroller.scrollTop < 48;
    els.logsBody.textContent = "";
    if (!sessionLogs.length) {
      els.logsBody.appendChild(placeholderBlock(
        "",
        "No server requests in this session yet."
      ));
      return;
    }
    var wrap = document.createElement("div");
    wrap.className = "log-table-wrap";
    var table = document.createElement("table");
    table.className = "log-table";
    var thead = document.createElement("thead");
    var headRow = document.createElement("tr");
    ["Time", "Method", "Server", "Path", "Status", "Duration"].forEach(function (label) {
      var th = document.createElement("th");
      th.scope = "col";
      th.textContent = label;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    var tbody = document.createElement("tbody");
    sessionLogs.slice().reverse().forEach(function (entry) {
      var failed = entry.status === "error" || (Number(entry.status) >= 400);
      var row = document.createElement("tr");
      if (entry.status === "pending") row.className = "is-pending";
      if (failed) row.className += (row.className ? " " : "") + "is-error";
      [
        ["log-time", formatLogTime(entry.time)],
        ["log-method", entry.method || ""],
        ["log-server", logServerLabel(entry)],
        ["log-path", displayRequestPath(entry.path || "")],
        ["log-status", entry.status || ""],
        ["log-ms", entry.ms === "" || entry.ms == null ? "" : entry.ms + " ms"]
      ].forEach(function (pair) {
        var cell = document.createElement("td");
        cell.className = pair[0];
        cell.textContent = pair[1];
        row.appendChild(cell);
      });
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    els.logsBody.appendChild(wrap);
    var scroller = document.getElementById("panel-logs");
    if (scroller && (stick || state.page === "logs")) scroller.scrollTop = 0;
  }

  function formatLogTime(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleTimeString([], { hour12: false });
  }

  function logServerLabel(entry) {
    if (!entry) return "";
    return entry.serverUrl || entry.server || fhirServerUrl() || "";
  }

  function restoreWorkspace() {
    var raw = sessionStorage.getItem(storageKey());
    if (!raw) return;
    try {
      var saved = JSON.parse(raw);
      if (saved.serverUrl && saved.serverUrl !== fhirServerUrl()) return;
      if (Array.isArray(saved.authoring)) state.authoring = saved.authoring;
      if (saved.selected) state.selected = saved.selected;
      if (saved.openPatients) state.openPatients = saved.openPatients;
      if (saved.openPatientGroups) state.openPatientGroups = saved.openPatientGroups;
      state.appliedDefinition = saved.appliedDefinition || null;
      if (saved.unseenPages) {
        state.unseenPages = {
          patients: saved.unseenPages.patients === true,
          logs: saved.unseenPages.logs === true
        };
      }
      if (isWorkspacePage(saved.page)) {
        state.page = saved.page;
      } else if (isWorkspacePage(saved.expanded)) {
        state.page = saved.expanded;
      }
    } catch (error) {
      sessionStorage.removeItem(storageKey());
    }
  }

  function requireSmartSession() {
    var boot = document.getElementById("boot");
    var params = new URLSearchParams(location.search);
    var cameBackFromAuth = params.has("code") || params.has("error") || params.has("state");

    if (!window.FHIR || !FHIR.oauth2) {
      location.replace(LAUNCH_PAGE);
      return Promise.resolve(null);
    }

    return FHIR.oauth2.ready()
      .then(function (client) {
        var serverUrl = (client.state && client.state.serverUrl) || "";
        if (!isAllowedSmartServer(serverUrl)) {
          sessionStorage.clear();
          location.replace(LAUNCH_PAGE);
          return null;
        }
        return client;
      })
      .catch(function (error) {
        if (cameBackFromAuth) {
          boot.hidden = false;
          boot.classList.add("is-error");
          boot.textContent = (error && error.message) || "SMART sign-in did not finish.";
          return null;
        }
        location.replace(LAUNCH_PAGE);
        return null;
      });
  }

  function isWorkspacePage(page) {
    return page === "about" || page === "authoring" || page === "patients" || page === "codesystems" || page === "fhirserver" || page === "logs";
  }

  function renderFhirServer() {
    if (!els.fhirserverBody) return;
    renderPageCounts();
    els.fhirserverBody.textContent = "";
    if (!fhirClient) {
      els.fhirserverBody.appendChild(placeholderBlock(
        "",
        "FHIR server details appear after SMART sign-in."
      ));
      return;
    }

    var card = document.createElement("article");
    card.className = "card record-card";

    ensureFhirServerName();

    var heading = document.createElement("h2");
    heading.textContent = fhirServerDisplayName(fhirServerInfo);
    card.appendChild(heading);

    card.appendChild(recordFacts([
      ["FHIR base URL", fhirServerUrl() || "Not recorded"],
      ["Metadata request", capabilityRequestPath()]
    ]));

    var token = (fhirClient.state && fhirClient.state.tokenResponse) || {};
    if (token.scope) {
      var scopes = document.createElement("p");
      scopes.className = "lede";
      scopes.textContent = "Granted scopes from the SMART token: " + token.scope;
      card.appendChild(scopes);
    }

    card.appendChild(fhirProofPanel());
    els.fhirserverBody.appendChild(card);
  }

  function fhirProofPanel() {
    var panel = document.createElement("section");
    panel.className = "fhir-proof";

    var note = document.createElement("p");
    note.className = "lede";
    note.textContent = "This check reads the signed-in FHIR server CapabilityStatement with GET metadata.";
    panel.appendChild(note);

    var actions = document.createElement("p");
    actions.className = "form-actions";
    var button = document.createElement("button");
    button.type = "button";
    button.className = "primary";
    button.id = "fhir-prove";
    button.textContent = fhirServerLoading ? "Checking FHIR Connection…" : "Check FHIR Connection";
    button.disabled = fhirServerLoading;
    button.addEventListener("click", proveFhirConnection);
    actions.appendChild(button);
    panel.appendChild(actions);

    var status = document.createElement("div");
    status.id = "fhir-status";
    status.className = "fhir-status";
    if (fhirServerError) {
      status.appendChild(placeholderBlock("", fhirServerError, "error"));
    } else if (fhirProof) {
      status.appendChild(fhirProofSuccess(fhirProof));
      status.appendChild(fhirProofResult(fhirProof));
    }
    panel.appendChild(status);
    return panel;
  }

  function fhirProofSuccess(proof) {
    var banner = document.createElement("p");
    banner.className = "proof-success";
    banner.setAttribute("role", "status");

    var mark = document.createElement("span");
    mark.className = "proof-check";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "✓";
    banner.appendChild(mark);

    var text = document.createElement("span");
    var resourceType = (proof.capabilityStatement && proof.capabilityStatement.resourceType) || "CapabilityStatement";
    text.textContent = "Success. This check asked the signed-in FHIR server for its CapabilityStatement with GET metadata. If it worked, you should see Connection Live, the metadata request, and the "
      + resourceType
      + " JSON below.";
    banner.appendChild(text);
    return banner;
  }

  function fhirProofResult(proof) {
    var wrap = document.createElement("div");
    var capability = proof.capabilityStatement || {};
    wrap.appendChild(recordFacts([
      ["Connection", proof.ok ? "Live" : "Not proved"],
      ["FHIR base URL", proof.baseUrl],
      ["Metadata request", proof.metadataRequest],
      ["FHIR version", capability.fhirVersion],
      ["Software", (capability.software && capability.software.name) || "Not recorded"]
    ]));

    if (proof.capabilityStatement) {
      var label = document.createElement("p");
      label.className = "lede";
      label.textContent = "FHIR CapabilityStatement from " + proof.metadataRequest;
      wrap.appendChild(label);
      var pre = document.createElement("pre");
      pre.className = "fhir-json capability-json";
      pre.textContent = JSON.stringify(proof.capabilityStatement, null, 2);
      wrap.appendChild(pre);
    }
    return wrap;
  }

  function ensureFhirServerName() {
    if (!fhirClient || fhirServerInfo || fhirServerNameLoading || fhirServerLoading || fhirServerNameAttempted) return;
    fhirServerNameLoading = true;
    fhirServerNameAttempted = true;
    fhirRequest("metadata").then(function (capability) {
      fhirServerNameLoading = false;
      if (capability && capability.resourceType === "CapabilityStatement") {
        fhirServerInfo = capability;
        renderFhirServer();
      }
    }).catch(function () {
      fhirServerNameLoading = false;
    });
  }

  function fhirServerDisplayName(capability) {
    if (!capability) return "FHIR server";
    var implementation = capability.implementation && capability.implementation.description;
    if (implementation) return implementation;
    return (capability.software && capability.software.name) || "FHIR server";
  }

  function proveFhirConnection() {
    if (!fhirClient) return;
    fhirServerLoading = true;
    fhirServerError = "";
    fhirProof = null;
    renderFhirServer();
    fhirRequest("metadata").then(function (capability) {
      fhirServerLoading = false;
      if (!capability || capability.resourceType !== "CapabilityStatement") {
        fhirServerInfo = null;
        fhirProof = null;
        fhirServerError = "The FHIR server returned no CapabilityStatement.";
      } else {
        fhirServerInfo = capability;
        fhirProof = {
          ok: true,
          baseUrl: fhirServerUrl(),
          metadataRequest: capabilityRequestPath(),
          capabilityStatement: capability
        };
      }
      renderFhirServer();
    }).catch(function (error) {
      fhirServerLoading = false;
      fhirServerInfo = null;
      fhirProof = null;
      fhirServerError = (error && error.message) || "Could not read the FHIR CapabilityStatement.";
      renderFhirServer();
    });
  }

  function capabilityRequestPath() {
    var base = fhirServerUrl();
    if (!base) return "metadata";
    return base.replace(/\/$/, "") + "/metadata";
  }

  function fhirServerUrl() {
    return (fhirClient && fhirClient.state && fhirClient.state.serverUrl) || "";
  }

  function isAllowedSmartServer(serverUrl) {
    try {
      return /(^|\.)smarthealthit\.org$/i.test(new URL(serverUrl).hostname);
    } catch (error) {
      return false;
    }
  }

  function isPagesPrediabetesDemo(definition) {
    return Boolean(definition && definition.key === PAGES_EXAMPLE_KEY);
  }

  function showSignedInApp(client) {
    document.getElementById("boot").hidden = true;
    document.getElementById("app-chrome").hidden = false;
    readSignedInIdentity().then(function (label) {
      els.identity.textContent = label;
    });
  }

  function readSignedInIdentity() {
    var token = (fhirClient && fhirClient.state && fhirClient.state.tokenResponse) || {};
    if (!token.fhirUser || !fhirClient) return Promise.resolve("clinician");
    return fhirRequest(token.fhirUser).then(function (resource) {
      return formatHumanName(resource);
    }).catch(function () {
      return "clinician";
    });
  }

  function loadPatients() {
    if (!fhirClient) return;
    patientsLoading = true;
    patientsError = "";
    renderPatients();
    loadPatientPages("Patient?_count=150").then(function (rows) {
      state.patients = rows;
      if (!currentPatient() && state.patients[0]) state.selected.patients = state.patients[0].key;
      patientsLoading = false;
      renderPatients();
      if (state.appliedDefinition) evaluatePrediabetesOnSandbox();
    }).catch(function (error) {
      patientsLoading = false;
      patientsError = (error && error.message) || "Could not read Patient resources from the FHIR server.";
      renderPatients();
    });
  }

  function loadPatientPages(url, acc) {
    acc = acc || [];
    return fhirRequest(url).then(function (bundle) {
      var rows = bundleResources(bundle).filter(function (resource) {
        return resource.resourceType === "Patient";
      }).map(patientListItem);
      var next = ((bundle && bundle.link) || []).filter(function (link) {
        return link.relation === "next" && link.url;
      })[0];
      var all = acc.concat(rows);
      if (next) return loadPatientPages(next.url, all);
      return all;
    });
  }

  function loadPatientChart(key) {
    if (!fhirClient || !key) return;
    ensurePatientChart(key).then(function () {
      renderPatients();
    });
  }

  function ensurePatientChart(key) {
    if (!fhirClient || !key) return Promise.resolve(null);
    if (chartCache[key] && !chartCache[key].loading && (chartCache[key].patient || chartCache[key].error)) {
      return Promise.resolve(chartCache[key]);
    }
    if (chartCache[key] && chartCache[key].pending) return chartCache[key].pending;
    chartCache[key] = { loading: true };
    chartCache[key].pending = Promise.all([
      readResource("Patient/" + key),
      searchPatient("Condition", key),
      searchPatient("Observation", key),
      searchPatient("Encounter", key),
      searchPatient("MedicationRequest", key),
      searchPatient("AllergyIntolerance", key)
    ]).then(function (parts) {
      chartCache[key] = {
        loading: false,
        patient: parts[0].resource,
        conditions: parts[1].resources,
        observations: parts[2].resources,
        encounters: parts[3].resources,
        medications: parts[4].resources,
        allergies: parts[5].resources,
        errors: {
          Patient: parts[0].error,
          Condition: parts[1].error,
          Observation: parts[2].error,
          Encounter: parts[3].error,
          MedicationRequest: parts[4].error,
          AllergyIntolerance: parts[5].error
        }
      };
      if (parts[0].error) chartCache[key].error = "Could not read Patient/" + key + ".";
      return chartCache[key];
    });
    return chartCache[key].pending;
  }

  function applyReadyDefinition() {
    var item = currentAuthoring();
    if (!item) return;
    readFormIntoState();
    var problem = validateDefinition(item);
    if (problem) {
      setStatus(problem, "err");
      return;
    }
    state.appliedDefinition = {
      key: item.key,
      label: markdownLabel(item.markdown) || item.label,
      markdown: item.markdown,
      fhirQuery: sandboxFhirQueryText()
    };
    persistWorkspace();
    renderAuthoringList();
    setStatus("Definition applied. Open Patients to see Match and Non-match.", "ok");
    markPageUnseen("patients");
    evaluatePrediabetesOnSandbox();
  }

  function evaluatePrediabetesOnSandbox() {
    if (!state.patients.length) {
      renderPatients();
      return;
    }
    if (!isPagesPrediabetesDemo(state.appliedDefinition)) {
      patientsEvaluating = false;
      patientsError = "Apply on this sandbox demo works for C — Prediabetes without type 2 diabetes.";
      renderPatients();
      return;
    }
    patientsEvaluating = true;
    patientsError = "";
    renderPatients();
    markPageUnseen("patients");
    markPageUnseen("logs");
    Promise.all([
      loadConditionPages("Condition?code=" + PREDIABETES + "&_count=150"),
      loadConditionPages("Condition?code=" + TYPE_2_DIABETES + "&_count=150")
    ]).then(function (parts) {
      var prediabetesIds = patientIdsFromConditions(parts[0], PREDIABETES);
      var diabetesIds = patientIdsFromConditions(parts[1], TYPE_2_DIABETES);
      patientsEvaluating = false;
      state.patients.forEach(function (item) {
        var hasPrediabetes = Boolean(prediabetesIds[item.key]);
        var hasDiabetes = Boolean(diabetesIds[item.key]);
        item.caseMatch = hasPrediabetes && !hasDiabetes;
        if (item.caseMatch) {
          item.matchDetail = "Has Condition SNOMED 714628002 (Prediabetes (finding)) and no Condition SNOMED 44054006 (Diabetes mellitus type 2 (disorder)).";
          item.matchLabel = "Matches Case";
        } else if (hasPrediabetes && hasDiabetes) {
          item.matchDetail = "Has Prediabetes, but also has type 2 diabetes, so the exclusion holds.";
          item.matchLabel = "Does not match";
        } else if (hasDiabetes) {
          item.matchDetail = "Has Condition SNOMED 44054006 (Diabetes mellitus type 2 (disorder)).";
          item.matchLabel = "Does not match";
        } else {
          item.matchDetail = "No Prediabetes Condition SNOMED 714628002 was returned for this patient.";
          item.matchLabel = "Does not match";
        }
      });
      persistWorkspace();
      renderPatients();
      markPageUnseen("patients");
      markPageUnseen("logs");
    }).catch(function () {
      patientsEvaluating = false;
      patientsError = "Could not evaluate Prediabetes without type 2 diabetes. The Condition searches failed, so patients are not treated as Non-match.";
      state.patients.forEach(function (item) {
        item.caseMatch = null;
        item.matchDetail = "";
        item.matchLabel = "";
      });
      renderPatients();
      markPageUnseen("patients");
      markPageUnseen("logs");
    });
  }

  function loadConditionPages(url, acc) {
    acc = acc || [];
    return fhirRequest(url).then(function (bundle) {
      var rows = bundleResources(bundle).filter(function (resource) {
        return resource.resourceType === "Condition";
      });
      var next = ((bundle && bundle.link) || []).filter(function (link) {
        return link.relation === "next" && link.url;
      })[0];
      var all = acc.concat(rows);
      if (next) return loadConditionPages(next.url, all);
      return all;
    });
  }

  function patientIdsFromConditions(conditions, code) {
    var ids = {};
    (conditions || []).forEach(function (condition) {
      if (!conditionHasCode(condition, code)) return;
      var patientId = conditionPatientId(condition);
      if (patientId) ids[patientId] = true;
    });
    return ids;
  }

  function conditionHasCode(condition, code) {
    return resourceCodings(condition).some(function (coding) {
      return coding.code === code;
    });
  }

  function conditionPatientId(condition) {
    var reference = condition && condition.subject && condition.subject.reference;
    if (!reference) return "";
    var parts = String(reference).split("/");
    return parts[parts.length - 1] || "";
  }

  function chartHasHighlights(highlights) {
    return Object.keys(highlights.resources).length > 0;
  }

  // Mark the Conditions that decided example C: Prediabetes on a Match, and
  // type 2 diabetes on a Non-match.
  function chartHighlights(item, chart) {
    var highlights = { resources: {} };
    if (!state.appliedDefinition || item.caseMatch == null) return highlights;
    var code = item.caseMatch ? PREDIABETES : TYPE_2_DIABETES;
    (chart.conditions || []).forEach(function (condition) {
      if (conditionHasCode(condition, code)) {
        highlights.resources[resourceKey(condition)] = item.caseMatch ? "match" : "exclude";
      }
    });
    return highlights;
  }

  function resourceCodings(resource) {
    var concepts = [];
    if (resource.code) concepts.push(resource.code);
    if (resource.medicationCodeableConcept) concepts.push(resource.medicationCodeableConcept);
    if (Array.isArray(resource.type)) concepts = concepts.concat(resource.type);
    var codings = [];
    concepts.forEach(function (concept) {
      (concept.coding || []).forEach(function (coding) { codings.push(coding); });
    });
    return codings;
  }

  function readResource(path) {
    return fhirRequest(path).then(function (resource) {
      return { resource: resource, error: null };
    }).catch(function (error) {
      return { resource: null, error: (error && error.message) || "read failed" };
    });
  }

  function searchPatient(type, patientId) {
    return loadSearchPages(type + "?patient=" + encodeURIComponent(patientId) + "&_count=150").then(function (resources) {
      return { resources: resources, error: null };
    }).catch(function (error) {
      return { resources: [], error: (error && error.message) || "search failed" };
    });
  }

  function loadSearchPages(url, acc) {
    acc = acc || [];
    return fhirRequest(url).then(function (bundle) {
      var rows = bundleResources(bundle);
      var next = ((bundle && bundle.link) || []).filter(function (link) {
        return link.relation === "next" && link.url;
      })[0];
      var all = acc.concat(rows);
      if (next) return loadSearchPages(next.url, all);
      return all;
    });
  }

  function bundleResources(bundle) {
    return ((bundle && bundle.entry) || []).map(function (entry) {
      return entry.resource;
    }).filter(Boolean);
  }

  function patientListItem(patient) {
    return {
      key: patient.id,
      label: formatHumanName(patient),
      name: formatHumanName(patient),
      fhirId: "Patient/" + patient.id,
      identifiers: patientIdentifierValues(patient),
      birthDate: patient.birthDate || "",
      gender: patient.gender || ""
    };
  }

  function formatHumanName(resource) {
    var names = resource && Array.isArray(resource.name) ? resource.name : [];
    var name = names.filter(function (item) { return item.use === "official"; })[0] || names[0];
    if (!name) return (resource && resource.id) || "Name not recorded";
    if (name.text) return name.text;
    var given = Array.isArray(name.given) ? name.given.join(" ") : "";
    return ((given + " " + (name.family || "")).trim()) || "Name not recorded";
  }

  function fetchExampleText(path) {
    return fetch(EXAMPLES_ROOT + path).then(function (response) {
      if (!response.ok) throw new Error("Could not read examples/" + path + ".");
      return response.text();
    });
  }

  function loadExistingExamples() {
    examplesError = "";
    var savedByKey = {};
    (state.authoring || []).forEach(function (item) {
      if (item && item.key) savedByKey[item.key] = item;
    });
    var previousSelected = state.selected.authoring;
    return fetch(EXAMPLES_ROOT + "catalog.json").then(function (response) {
      if (!response.ok) throw new Error("Could not read examples/catalog.json.");
      return response.json();
    }).then(function (catalog) {
      return Promise.all((catalog.examples || []).map(function (entry) {
        return Promise.all([
          fetchExampleText(entry.markdown),
          fetchExampleText(entry.python)
        ]).then(function (parts) {
          var saved = savedByKey[entry.key] || {};
          return {
            key: entry.key,
            label: entry.label,
            markdown: saved.markdown || parts[0],
            casePython: parts[1],
            originalMarkdown: parts[0],
            markdownPath: "examples/" + entry.markdown,
            pythonPath: "examples/" + entry.python,
            example: true
          };
        });
      }));
    }).then(function (items) {
      state.authoring = items;
      var selectedStillThere = items.some(function (item) {
        return item.key === previousSelected;
      });
      state.selected.authoring = selectedStillThere ? previousSelected : (items[0] ? items[0].key : "");
      persistWorkspace();
    });
  }

  function findTemplate(key) {
    return window.FENOTYPER_TEMPLATES.filter(function (item) {
      return item.key === key;
    })[0] || window.FENOTYPER_TEMPLATES[0];
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function setStatus(text, kind) {
    els.status.textContent = text;
    els.status.className = "status " + (kind || "");
  }
})();
