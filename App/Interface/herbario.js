const mainTabs = ["Hoje", "Agenda", "Bem-estar", "Explorar"];
const pageDetails = {
  Agenda: ["A tua agenda", "Consulta os teus compromissos por data."],
  "Bem-estar": ["Bem-estar", ""],
  Explorar: ["Explorar", "Tudo o que a app faz, num só sítio."],
  "Por retomar": ["Por retomar", "Tarefas de dias anteriores que ficaram por concluir.", "Hoje"],
  Hábitos: ["As tuas rotinas", "Acompanha o progresso dos teus hábitos.", "Explorar"],
  Foco: ["Tempo para focar", "Uma coisa de cada vez.", "Explorar"],
  Fitness: ["Exercício e alimentação", "Treinos, modalidades e calorias.", "Explorar"],
  Treinos: ["Treinos", "Escolhe exercícios para o treino do dia.", "Fitness"],
  "Calorias dos alimentos": ["Calorias dos alimentos", "Calcula uma porção ou soma uma refeição.", "Fitness"],
  Receitas: ["Receitas", "As tuas receitas guardadas.", "Explorar"],
  "Meu pet": ["Meu pet", "Cuidados, vacinas e dicas.", "Explorar"],
  Comportamentos: ["Comportamentos e dicas", "Cuidados para o teu cão ou gato.", "Meu pet"],
  Meditação: ["Meditação", "Três práticas escritas para começar.", "Bem-estar"],
  Devocional: ["Devocional", "Reflexão, oração ou intenção e notas.", "Bem-estar"],
  Pug: ["O teu Pug", "Aparência, voz, alarmes e cópia de segurança.", "Hoje"]
};
const fullScreens = new Set(["Editar tarefa", "Rever lembrete", "Escrever tarefa", "Ditar lembrete",
  "Rever lembretes da imagem", "Editar hábito", "Novo hábito", "Nova receita", "Editar receita",
  "Rever receita", "Editar perfil", "Registo de vacina"]);
const symbols = {
  grid: "M3 3 H10 V10 H3 Z M14 3 H21 V10 H14 Z M3 14 H10 V21 H3 Z M14 14 H21 V21 H14 Z",
  bell: "M5 17 H19 L17 13 V9 A5 5 0 0 0 7 9 V13 Z M10 20 Q12 23 14 20",
  gear: "M10 3 H14 L15 6 L18 6 L20 9 L18 12 L20 15 L18 18 H15 L14 21 H10 L9 18 H6 L4 15 L6 12 L4 9 L6 6 H9 Z M15 12 A3 3 0 1 1 9 12 A3 3 0 1 1 15 12",
  pen: "M4 20 L5 15 L16 4 Q18 2 21 5 Q23 7 20 9 L9 20 Z M14 6 L19 11",
  mic: "M9 10 V5 A3 3 0 0 1 15 5 V10 A3 3 0 0 1 9 10 M6 10 A6 6 0 0 0 18 10 M12 16 V21 M9 21 H15",
  camera: "M3 7 H7 L9 4 H15 L17 7 H21 V20 H3 Z M16 13 A4 4 0 1 1 8 13 A4 4 0 1 1 16 13",
  leaf: "M4 20 L18 6 M6 17 Q2 5 20 4 Q20 20 6 17",
  book: "M12 5 Q8 2 3 4 V18 Q8 17 12 20 Q16 17 21 18 V4 Q16 2 12 5 V20",
  sun: "M16 12 A4 4 0 1 1 8 12 A4 4 0 1 1 16 12 M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M5 5 L7 7 M17 17 L19 19 M5 19 L7 17 M17 7 L19 5",
  clock: "M22 12 A10 10 0 1 1 2 12 A10 10 0 1 1 22 12 M12 6 V12 L16 15",
  mood0: "M22 12 A10 10 0 1 1 2 12 A10 10 0 1 1 22 12 M8 9 H8.1 M16 9 H16.1 M7 17 Q12 11 17 17",
  mood1: "M22 12 A10 10 0 1 1 2 12 A10 10 0 1 1 22 12 M8 9 H8.1 M16 9 H16.1 M9 16 Q12 13 15 16",
  mood2: "M22 12 A10 10 0 1 1 2 12 A10 10 0 1 1 22 12 M8 9 H8.1 M16 9 H16.1 M8 15 H16",
  mood3: "M22 12 A10 10 0 1 1 2 12 A10 10 0 1 1 22 12 M8 9 H8.1 M16 9 H16.1 M7 14 Q12 20 17 14",
  mood4: "M22 12 A10 10 0 1 1 2 12 A10 10 0 1 1 22 12 M6 9 Q8 6 10 9 M14 9 Q16 6 18 9 M7 13 H17 Q16 18 12 18 Q8 18 7 13 Z",
  arrow: "M9 5 L16 12 L9 19",
  back: "M15 5 L8 12 L15 19",
  plus: "M12 5 V19 M5 12 H19",
  minus: "M5 12 H19",
  check: "M4 12 L9 17 L20 6",
  photo: "M3 4 H21 V20 H3 Z M3 17 L8 11 L12 15 L16 10 L21 15 M8 8 H8.1",
  weight: "M8 12 H16 M4 7 H8 V17 H4 Z M16 7 H20 V17 H16 Z M2 10 V14 M22 10 V14",
  paw: "M7 16 Q8 12 12 12 Q16 12 17 16 Q19 21 12 19 Q5 21 7 16 M4 10 V8 M9 7 V4 M15 7 V4 M20 10 V8",
  music: "M8 18 V6 L20 3 V15 M8 18 Q2 15 2 20 Q2 23 8 20 Z M20 15 Q14 12 14 17 Q14 20 20 17 Z"
};
function glyph(name) {
  const icon = el("canvas", "glyph");
  icon.width = icon.height = 48;
  icon.setAttribute("aria-hidden", "true");
  const context = icon.getContext("2d");
  context.scale(2, 2);
  context.lineWidth = 1.65;
  context.lineJoin = context.lineCap = "round";
  context.stroke(new Path2D(symbols[name]));
  return icon;
}
function iconButton(name, label, action, className = "") {
  const button = btn("", action, "icon-button " + className);
  button.append(glyph(name));
  button.setAttribute("aria-label", label);
  button.title = label;
  return button;
}
function botanical() {
  const canvas = el("canvas", "botanical");
  canvas.width = 224;
  canvas.height = 180;
  canvas.setAttribute("aria-hidden", "true");
  const g = canvas.getContext("2d");
  g.scale(2, 2);
  g.lineCap = "round";
  g.strokeStyle = "#709a78";
  g.lineWidth = 1.45;
  g.stroke(new Path2D("M59 86 Q52 50 32 12 M47 55 Q60 44 66 40 M45 49 Q31 38 19 43 M54 70 Q37 62 25 70 M55 73 Q68 63 77 63"));
  g.fillStyle = "#628e73";
  g.fill(new Path2D("M35 21 Q20 16 21 4 Q34 7 35 21 M41 32 Q45 16 54 19 Q55 30 41 32 M44 52 Q26 33 12 43 Q22 55 44 52 M48 55 Q55 38 71 38 Q70 54 48 55 M53 72 Q32 60 21 73 Q40 82 53 72 M56 73 Q62 61 80 61 Q75 74 56 73"));
  g.strokeStyle = "#dca52c";
  g.stroke(new Path2D("M89 87 Q91 55 104 17 M95 48 Q90 39 85 34 M98 37 L109 29"));
  g.fillStyle = "#dfa931";
  for (const [x, y, radius] of [[104, 13, 4], [85, 32, 3], [109, 29, 3]]) {
    g.beginPath();
    g.arc(x, y, radius, 0, Math.PI * 2);
    g.fill();
  }
  return canvas;
}
function dateWords(date = today()) {
  return new Date(date + "T12:00:00").toLocaleDateString("pt-PT", {weekday:"long", day:"numeric", month:"long"});
}
function headerContent(title, subtitle, top, extra) {
  return el("div", "mast-inner", top, el("div", "mast-text",
    el("h1", "", title), subtitle ? txt(subtitle) : null), botanical(), extra);
}
function backButton(label, action) {
  const button = btn(label, action, "mast-back");
  button.prepend(glyph("back"));
  return button;
}
function mainNavigation() {
  const navigation = $("nav"), isPrimary = mainTabs.includes(tab);
  navigation.hidden = !isPrimary && !["Hábitos", "Foco", "Fitness", "Receitas", "Meu pet"].includes(tab);
  navigation.replaceChildren(...mainTabs.map((name, index) => {
    const button = btn("", () => go(name));
    button.append(el("span", "tile", index === 3 ? glyph("grid") : tabIcon(index)), name);
    if (name === (isPrimary ? tab : "Explorar")) button.setAttribute("aria-current", "page");
    return button;
  }));
}
function renderMast() {
  const mast = $("#mast");
  mast.dataset.screen = tab;
  mainNavigation();
  if (tab === "Hoje") {
    const hour = new Date().getHours();
    const title = hour < 12 ? "Bom dia" : hour < 19 ? "Boa tarde" : "Boa noite";
    const weather = homeWeather();
    mast.replaceChildren(el("div", "mast-inner home-mast",
      el("div", "mast-top", el("span", "brand", "Pug Planner"),
        row(iconButton("bell", "Verificar autorização de alarmes", diagnoseAlarms),
            iconButton("gear", "Pug e definições", () => go("Pug")))),
      el("div", "home-headline", el("div", "mast-text", el("p", "date-label", dateWords()),
        el("h1", "", title), weather), el("div", "pug-medallion", pug())),
      botanical(), el("div", "home-actions",
        btn("＋ Nova tarefa", () => taskChooser(today()), "hero-action"),
        iconButton("mic", "Ditar lembrete", () => capture("voice")),
        iconButton("camera", "Criar a partir de imagem", () => capture("photo")))));
    return;
  }
  let [title, subtitle, parent] = pageDetails[tab];
  if (tab === "Bem-estar") subtitle = dateWords();
  if (tab === "Treinos" && section === "plan") {
    title = "Treino do dia";
    subtitle = "Toca nas séries para registar.";
  }
  const back = returnPage || parent;
  const label = back === "Fitness" || ["Comportamentos", "Calorias dos alimentos"].includes(back) ? "Voltar" : back;
  const top = parent ? backButton(label, () => {
    if (tab === "Treinos" && section === "plan") {
      section = lastCatalogSection;
      render();
      window.scrollTo(0, 0);
    } else go(back, false);
  }) : el("div", "mast-top", el("span", "brand", "Pug Planner"),
    iconButton("gear", "Pug e definições", () => go("Pug")));
  mast.replaceChildren(headerContent(title, subtitle, top));
}
function feature(label, description, icon, tone, action) {
  const button = btn("", action, "feature");
  button.append(el("span", "feature-icon", glyph(icon)),
    el("span", "feature-text", el("strong", "", label), description ? el("small", "", description) : null),
    el("span", "feature-arrow", glyph("arrow")));
  button.dataset.tone = tone;
  return button;
}
function shortcut(label, description, icon, tone, action) {
  const button = btn("", action, "shortcut");
  button.dataset.tone = tone;
  button.append(glyph(icon), el("strong", "", label), el("small", "", description));
  return button;
}
function features(title, ...children) {
  return el("section", "feature-section", heading(title), el("div", "feature-list", ...children));
}
function explore() {
  const pugSettings = feature("Pug e definições", "Aparência, voz, alarmes e cópia", "paw", "clay", () => go("Pug"));
  const portrait = pug().cloneNode(false);
  portrait.alt = "";
  portrait.removeAttribute("role");
  portrait.removeAttribute("tabindex");
  portrait.classList.remove("wave");
  pugSettings.querySelector(".feature-icon").replaceChildren(portrait);
  page.append(
    features("Rotinas",
      feature("Hábitos", "Metas e registos diários", "leaf", "sage", () => go("Hábitos")),
      feature("Foco", "Sessões de trabalho e pausas", "clock", "lilac", () => go("Foco")),
      feature("Exercício e alimentação", "Treinos, modalidades e calorias", "weight", "sand", () => go("Fitness"))),
    features("Cadernos pessoais",
      feature("Receitas", "Tradicionais e saudáveis", "book", "clay", () => go("Receitas")),
      feature("Meu pet", "Cuidados, vacinas e dicas", "paw", "sage", () => go("Meu pet"))),
    features("Para a mente",
      feature("Meditação", "Três práticas escritas", "leaf", "lilac", () => go("Meditação")),
      feature("Devocional", "Reflexão e nota do dia", "book", "sand", () => go("Devocional"))),
    features("O teu Pug",
      pugSettings));
}
function clockText(date = new Date()) {
  return date.toLocaleTimeString("pt-PT", {hour:"2-digit", minute:"2-digit"});
}
function homeWeather() {
  const place = data.weatherPlace;
  if (place && !weatherBusy && Date.now() - lastAttempt > 3600000 &&
      (!cache || cache.city !== place.name || Date.now() - cache.when > 3600000)) {
    queueMicrotask(() => updateWeather(place));
  }
  const current = cache && cache.city === place?.name;
  const weather = btn("", citySheet, "mast-weather");
  weather.append(glyph("sun"), el("span", "", current
    ? Math.round(cache.temp) + "° · " + weatherDescription(cache.code)
    : place?.name || "Escolher cidade"));
  const detail = el("div", "mast-weather-box", weather);
  if (current) detail.append(el("small", "", place.name + " · atualizado às " + clockText(new Date(cache.when))));
  else detail.append(el("time", "planner-clock", clockText()));
  if (weatherError) detail.append(el("small", "", weatherError));
  return detail;
}
function diagnoseAlarms() {
  if (!native("diagnose")) notice("Os alarmes de sistema estão disponíveis na app para iPhone.");
}
function taskChooser(date) {
  sheet("Nova tarefa",
    el("div", "feature-list",
      feature("Escrever tarefa", "Título, data, hora e prioridade", "pen", "sage", () => taskForm({date})),
      feature("Ditar lembrete", "Fala ou escreve uma frase", "mic", "sand", () => capture("voice")),
      feature("Usar fotografia ou imagem", "Lê o texto de uma imagem", "camera", "lilac", () => capture("photo"))),
    btn("Cancelar", closeSheet, "full-width"));
}
function dateChange(date, days) {
  const value = new Date(date + "T12:00:00");
  value.setDate(value.getDate() + days);
  return dayKey(value);
}
function dateControl(date, change, suffix = "") {
  const control = input("date", date);
  control.className = "date-native";
  control.setAttribute("aria-label", "Escolher data" + suffix);
  control.onchange = () => { if (validDay(control.value)) change(control.value); };
  return el("div", "date-control",
    iconButton("back", "Dia anterior" + suffix, () => change(dateChange(date, -1))),
    el("label", "date-display", dateWords(date), control),
    iconButton("arrow", "Dia seguinte" + suffix, () => change(dateChange(date, 1))),
    btn("Hoje", () => change(today()), "primary"));
}
function formPair(...children) { return el("div", "form-pair", ...children); }
function pills(select, labels = Array.from(select.options, option => option.text), style = "") {
  const choices = labels.map((label, index) => btn(label, () => {
    select.selectedIndex = index;
    select.dispatchEvent(new Event("change"));
  }));
  const update = () => choices.forEach((choice, index) => {
    choice.setAttribute("aria-pressed", index === select.selectedIndex);
    choice.classList.toggle("selected", index === select.selectedIndex);
  });
  select.addEventListener("change", update);
  select.hidden = true;
  update();
  return el("div", "pills " + style, select, ...choices);
}
function labeledControl(label, control) {
  return el("div", "control-field", el("strong", "field-label", label), control);
}
function toggleField(label, detail, on, change) {
  const control = input("checkbox");
  control.checked = on;
  control.onchange = () => change(control.checked);
  return el("label", "toggle-row", el("span", "", label, detail ? el("small", "", detail) : null), control);
}
function stepper(control, step, unit = "") {
  function adjust(delta) {
    if (control.disabled) return;
    control.value = Math.max(Number(control.min), Math.min(Number(control.max), Number(control.value) + delta));
    control.dispatchEvent(new Event("change"));
  }
  const name = control.getAttribute("aria-label") || "valor";
  const minus = iconButton("minus", "Diminuir " + name, () => adjust(-step));
  const plus = iconButton("plus", "Aumentar " + name, () => adjust(step));
  minus.disabled = plus.disabled = control.disabled;
  return el("div", "stepper", minus, control, unit ? el("span", "", unit) : null, plus);
}
function openSheet(title, items, options = {}) {
  const body = $("#sheet");
  document.body.append($("#toast"));
  const full = options.full ?? fullScreens.has(title);
  const close = options.back || closeSheet;
  const content = el("div", "sheet-content", ...items.filter(Boolean));
  dialog.dataset.layout = full ? "full" : "bottom";
  dialog.setAttribute("aria-label", title);
  if (full) {
    const top = el("div", "mast-top", backButton(options.backLabel || "Voltar", close));
    const submit = content.querySelector("form > button[type=submit]");
    if (submit && title !== "Rever receita") {
      top.append(btn(submit.textContent, () => submit.form.requestSubmit(submit), "mast-save"));
      submit.classList.add("editor-submit");
    }
    const header = el("div", "dialog-mast", headerContent(title, options.subtitle, top));
    body.replaceChildren(header, content);
  } else {
    const x = btn("×", close, "sheet-close");
    x.setAttribute("aria-label", "Fechar");
    body.replaceChildren(el("div", "sheet-grip"), el("div", "sheet-title", heading(title), x), content);
  }
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  content.scrollTop = 0;
}
function reminderField(select) {
  const label = () => select.options[select.selectedIndex]?.text || "Na hora";
  const trigger = feature("Antecedência do aviso", label(), "bell", "sand", choose);
  select.hidden = true;
  select.addEventListener("change", () => { trigger.querySelector("small").textContent = label(); });
  function choose() {
    const overlay = $("#offset-dialog");
    document.body.append($("#toast"));
    const values = Array.from(select.options, (option, index) => {
      const radio = input("radio", String(index));
      radio.name = "offset-choice";
      radio.checked = index === select.selectedIndex;
      return el("label", "radio-row", option.text, radio);
    });
    const close = btn("×", () => overlay.close(), "sheet-close");
    close.setAttribute("aria-label", "Fechar");
    overlay.replaceChildren(el("div", "sheet-grip"),
      el("div", "sheet-title", heading("Antecedência do aviso"), close),
      el("div", "sheet-content", el("div", "feature-list", ...values),
        txt("«1 dia antes» avisa à mesma hora do dia anterior."),
        btn("Aplicar", () => {
          const selection = overlay.querySelector(":checked");
          if (selection) {
            select.selectedIndex = Number(selection.value);
            select.dispatchEvent(new Event("change"));
          }
          overlay.close();
        }, "primary full-width")));
    overlay.showModal();
  }
  return el("div", "reminder-field", select, trigger);
}
