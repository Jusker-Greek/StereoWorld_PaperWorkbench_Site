(() => {
  const seed = window.PAPER_WORKBENCH_DATA;
  const storageKey = "stereo-xfactor-paper-workbench-v01";
  const state = loadState();
  let corpusLimit = 80;
  let fullCorpusLoaded = false;
  let originalPaperCount = 0;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      return { choices: saved?.choices || {}, custom: saved?.custom || {}, corpus: [...seed.corpus, ...(saved?.corpus || [])] };
    } catch (_) { return { choices: {}, custom: {}, corpus: [...seed.corpus] }; }
  }

  function mergeCorpus(items) {
    const known = new Set(state.corpus.map(item => item.id));
    items.forEach(item => {
      if (!known.has(item.id)) state.corpus.push({ ...item, topic: item.topic || "待标注", usage: item.usage || "原论文全文抽取", sourceType: item.source_type || item.sourceType || "原论文逐字句" });
    });
  }

  function save() {
    // Full-text corpus stays in data/corpus_full.json. Persist only user additions locally.
    const userCorpus = state.corpus.filter(item => String(item.id).startsWith("custom-") || item.sourceType === "我的句子");
    localStorage.setItem(storageKey, JSON.stringify({ choices: state.choices, custom: state.custom, corpus: userCorpus }));
    $("#saveStatus").textContent = "已自动保存 · " + new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
    renderDraft(); renderStats();
  }

  function allSlots() { return seed.sections.flatMap(section => section.paragraphs.flatMap(p => p.slots)); }
  function findSlot(slotId) { return allSlots().find(slot => slot.id === slotId); }
  function findOption(slotId, optionId) { return findSlot(slotId)?.options.find(option => option.id === optionId); }

  function renderNav() {
    $("#sectionCount").textContent = seed.sections.length + "章";
    $("#sectionNav").innerHTML = seed.sections.map((s, i) => `<button class="section-link ${i === 0 ? "active" : ""}" data-target="${s.id}"><span class="section-number">${s.number}</span><span>${s.title}<small>${s.subtitle}</small></span></button>`).join("");
    $$(".section-link").forEach(button => button.addEventListener("click", () => { document.getElementById(button.dataset.target).scrollIntoView({ behavior: "smooth", block: "start" }); $$(".section-link").forEach(b => b.classList.toggle("active", b === button)); }));
  }

  function renderOutline() {
    $("#outline").innerHTML = seed.sections.map((section, sectionIndex) => `
      <section id="${section.id}" class="section-card ${sectionIndex === 0 ? "open" : ""}">
        <button class="section-header" type="button"><div><p class="section-kicker">${section.number} / ${section.title.toUpperCase()}</p><h2>${section.title}</h2><span class="section-meta">${section.subtitle}</span></div><span class="chevron">›</span></button>
        <div class="section-body">${section.paragraphs.map((paragraph, pIndex) => `
          <article class="paragraph-card ${sectionIndex === 0 && pIndex === 0 ? "open" : ""}">
            <div class="paragraph-header"><div><h3>${paragraph.title}</h3><p class="paragraph-purpose">${paragraph.purpose}</p></div><span class="chevron">›</span></div>
            <div class="paragraph-body">${paragraph.slots.map(renderSlot).join("")}</div>
          </article>`).join("")}</div>
      </section>`).join("");
    $$(".section-header").forEach(header => header.addEventListener("click", () => header.parentElement.classList.toggle("open")));
    $$(".paragraph-header").forEach(header => header.addEventListener("click", () => header.parentElement.classList.toggle("open")));
  }

  function renderSlot(slot) {
    const chosen = state.choices[slot.id];
    const custom = state.custom[slot.id] || "";
    return `<div class="slot" data-slot="${slot.id}"><div class="slot-head"><span class="slot-label">${slot.label}</span>${chosen ? `<span class="tag">已选择</span>` : ""}</div><p class="slot-question">${slot.question}</p><div class="option-list">${slot.options.map(option => {
      const source = option.source || "";
      const linked = option.corpus ? state.corpus.find(item => item.id === option.corpus) : null;
      return `<label class="option ${chosen === option.id ? "selected" : ""}"><input type="radio" name="${slot.id}" value="${option.id}" ${chosen === option.id ? "checked" : ""}><span class="option-text">${option.text}<span class="option-note">${option.note || ""}</span>${linked ? `<span class="option-source">${sourceTypeLabel(linked)}</span>` : ""}</span>${source ? `<a class="source-link" href="${source}" target="_blank" rel="noreferrer">项目来源</a>` : linked?.url ? `<a class="source-link" href="${linked.url}" target="_blank" rel="noreferrer">原论文</a>` : ""}</label>`;
    }).join("")}</div><textarea class="custom-text" rows="2" placeholder="也可以在这里写你自己的句子或改写...">${escapeHtml(custom)}</textarea><div class="slot-footer"><button type="button" data-action="add-corpus">把当前句子收进语料库</button>${chosen ? `<button type="button" data-action="clear">清除选择</button>` : ""}</div></div>`;
  }

  function escapeHtml(text) { return String(text).replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c])); }
  function sourceTypeLabel(item) {
    const type = item.sourceType || item.source_type || (item.paper === "Paper-style seed" ? "模仿句" : item.paper === "我的语料" ? "我的句子" : "原论文逐字句");
    return `<span class="source-type source-${type === "原论文逐字句" ? "quote" : type === "我的句子" ? "user" : "seed"}">${escapeHtml(type)}</span>`;
  }

  function attachOutlineEvents() {
    $$(".slot").forEach(slotEl => {
      const slotId = slotEl.dataset.slot;
      $$('input[type="radio"]', slotEl).forEach(input => input.addEventListener("change", () => { state.choices[slotId] = input.value; renderOutline(); attachOutlineEvents(); save(); }));
      $(".custom-text", slotEl).addEventListener("input", event => { state.custom[slotId] = event.target.value; save(); });
      $("[data-action='clear']", slotEl)?.addEventListener("click", () => { delete state.choices[slotId]; renderOutline(); attachOutlineEvents(); save(); });
      $("[data-action='add-corpus']", slotEl).addEventListener("click", () => {
        const option = findOption(slotId, state.choices[slotId]);
        const text = state.custom[slotId] || option?.text;
        if (!text) return;
        addCorpus({ id: "custom-" + Date.now(), text, translation: "", topic: "我的句子", paper: "我的语料", year: "", url: "", usage: findSlot(slotId)?.label || "" });
      });
    });
  }

  function renderDraft() {
    const groups = seed.sections.map(section => {
      const lines = section.paragraphs.flatMap(paragraph => paragraph.slots.map(slot => ({ slot, option: findOption(slot.id, state.choices[slot.id]), custom: state.custom[slot.id] })).filter(x => x.option || x.custom));
      if (!lines.length) return "";
      return `<div class="draft-section"><h4>${section.title}</h4>${lines.map(x => `<p class="draft-line">${escapeHtml(x.custom || x.option.text)}</p>`).join("")}</div>`;
    }).join("");
    $("#draftPreview").innerHTML = groups || `<p class="draft-empty">还没有选择句子。展开左侧章节，选择一个句子后，这里会自动组合成当前草稿。</p>`;
  }

  function renderStats() {
    $("#slotCount").textContent = allSlots().length;
    $("#chosenCount").textContent = Object.keys(state.choices).length + Object.keys(state.custom).filter(id => state.custom[id]).length;
    $("#corpusCount").textContent = state.corpus.length;
    const originalPapers = state.corpus.filter(item => (item.sourceType || item.source_type) === "原论文逐字句");
    $("#paperCount").textContent = originalPaperCount || new Set(originalPapers.map(item => item.paper).filter(Boolean)).size;
  }

  function renderCorpus() {
    const filter = $("#topicFilter");
    const paperFilter = $("#paperFilter");
    const topics = [...new Set(state.corpus.map(item => item.topic).filter(Boolean))].sort();
    const papers = [...new Set(state.corpus.map(item => item.paper).filter(Boolean))].sort();
    filter.innerHTML = `<option value="all">全部主题</option>` + topics.map(topic => `<option value="${escapeHtml(topic)}">${escapeHtml(topic)}</option>`).join("");
    const previousPaper = paperFilter.value;
    paperFilter.innerHTML = `<option value="all">全部论文（${originalPaperCount || papers.length} 篇原论文）</option>` + papers.map(paper => `<option value="${escapeHtml(paper)}">${escapeHtml(paper)}</option>`).join("");
    if (papers.includes(previousPaper)) paperFilter.value = previousPaper;
    const draw = () => {
      const query = $("#corpusSearch").value.trim().toLowerCase();
      const topic = filter.value;
      const paper = paperFilter.value;
      const items = state.corpus.filter(item => (topic === "all" || item.topic === topic) && (paper === "all" || item.paper === paper) && (!query || [item.text, item.translation, item.topic, item.paper, item.usage].join(" ").toLowerCase().includes(query)));
      const visible = items.slice(0, corpusLimit);
      $("#corpusResultMeta").textContent = `显示 ${visible.length} / ${items.length} 条句子 · ${new Set(items.map(item => item.paper).filter(Boolean)).size} 篇论文`;
      $("#corpusList").innerHTML = items.length ? visible.map(item => `<article class="corpus-item"><div class="corpus-item-head">${sourceTypeLabel(item)}<span class="corpus-index">${escapeHtml(item.page ? `PDF 第 ${item.page} 页` : item.usage || "")}</span></div><p>${escapeHtml(item.text)}</p>${item.translation ? `<div class="corpus-meta"><span>${escapeHtml(item.translation)}</span></div>` : ""}<div class="corpus-meta"><span class="tag">${escapeHtml(item.topic || "未分类")}</span><span>${escapeHtml(item.paper || "未注明来源")}</span>${item.year ? `<span>${escapeHtml(item.year)}</span>` : ""}</div>${item.source_url || item.url ? `<a class="source-link" href="${item.source_url || item.url}" target="_blank" rel="noreferrer">打开原论文或来源 ↗</a>` : ""}<br><button data-corpus-id="${item.id}" type="button">放入第一个空槽位</button></article>`).join("") + (visible.length < items.length ? `<button id="showMoreCorpus" class="button secondary corpus-more" type="button">继续显示 ${Math.min(80, items.length-visible.length)} 条</button>` : "") : `<p class="draft-empty">没有匹配句子。可以点击“收集句子”加入自己的表达。</p>`;
      $$('[data-corpus-id]').forEach(button => button.addEventListener("click", () => useCorpus(button.dataset.corpusId)));
      $("#showMoreCorpus")?.addEventListener("click", () => { corpusLimit += 80; draw(); });
    };
    $("#corpusSearch").oninput = () => { corpusLimit = 80; draw(); }; filter.onchange = () => { corpusLimit = 80; draw(); }; paperFilter.onchange = () => { corpusLimit = 80; draw(); }; draw();
  }

  function useCorpus(corpusId) {
    const sentence = state.corpus.find(item => item.id === corpusId);
    const empty = allSlots().find(slot => !state.choices[slot.id] && !state.custom[slot.id]);
    if (!sentence || !empty) return;
    state.custom[empty.id] = sentence.text;
    renderOutline(); attachOutlineEvents(); save();
    document.querySelector(`[data-slot="${empty.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function addCorpus(item) { state.corpus.push(item); renderCorpus(); save(); }

  function download(filename, content, type) { const blob = new Blob([content], { type }); const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = filename; link.click(); URL.revokeObjectURL(link.href); }
  function exportWorkspace() { download("stereo-xfactor-paper-workbench.json", JSON.stringify({ version: seed.version, title: seed.title, choices: state.choices, custom: state.custom, corpus: state.corpus }, null, 2), "application/json"); }
  function exportMarkdown() {
    const lines = [`---`, `title: ${seed.title}`, `type: paper-workbench-export`, `generated: ${new Date().toISOString()}`, `---`, "", `# ${seed.title}`, ""];
    seed.sections.forEach(section => { lines.push(`## ${section.number} ${section.title}`, ""); section.paragraphs.forEach(paragraph => { lines.push(`### ${paragraph.title}`, `> ${paragraph.purpose}`, ""); paragraph.slots.forEach(slot => { const text = state.custom[slot.id] || findOption(slot.id, state.choices[slot.id])?.text || `[待填写] ${slot.label}`; lines.push(`- **${slot.label}** ${text}`); }); lines.push(""); }); });
    lines.push("## 语料库索引", ""); state.corpus.forEach(item => lines.push(`- ${item.text}（${item.paper || "未注明来源"} / ${item.topic || "未分类"}${item.url ? ` / ${item.url}` : ""}）`));
    download("stereo-xfactor-paper-workbench.md", lines.join("\n"), "text/markdown;charset=utf-8");
  }

  $("#exportJson").addEventListener("click", exportWorkspace); $("#exportMarkdown").addEventListener("click", exportMarkdown);
  $("#clearDraft").addEventListener("click", () => { state.choices = {}; state.custom = {}; renderOutline(); attachOutlineEvents(); save(); });
  $("#addSentence").addEventListener("click", () => $("#collectDialog").showModal());
  $("#collectForm").addEventListener("submit", event => { event.preventDefault(); addCorpus({ id: "custom-" + Date.now(), text: $("#newSentence").value.trim(), translation: $("#newTranslation").value.trim(), topic: $("#newTopic").value.trim(), paper: $("#newPaper").value.trim(), year: "", url: $("#newSourceUrl").value.trim(), usage: "用户收集", sourceType: "我的句子" }); event.target.reset(); $("#collectDialog").close(); });
  $("#importJson").addEventListener("change", event => { const file = event.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { try { const data = JSON.parse(reader.result); state.choices = data.choices || {}; state.custom = data.custom || {}; state.corpus = data.corpus || seed.corpus; renderAll(); save(); } catch (_) { alert("导入失败：这不是有效的工作区 JSON。"); } }; reader.readAsText(file); });

  function renderAll() { renderNav(); renderOutline(); attachOutlineEvents(); renderDraft(); renderCorpus(); renderStats(); }
  renderAll();
  fetch("data/corpus_full.json").then(response => response.ok ? response.json() : null).then(data => {
    if (!data) return;
    mergeCorpus(data.sentences || []);
    originalPaperCount = data.paper_count || 0;
    fullCorpusLoaded = true;
    renderCorpus(); renderStats();
    $("#saveStatus").textContent = `已载入 ${data.paper_count} 篇原论文 · ${data.sentence_count} 句`;
  }).catch(() => {});
})();
