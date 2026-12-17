(() => {
  const select = document.getElementById("courseLang");
  const back = document.getElementById("returnGuide");
  const languages = ["zh", "en", "es", "pt"];
  const pref = "dramacps-guide-manual-language-v1";
  const requested = new URLSearchParams(location.search).get("lang");
  let saved;
  try { saved = localStorage.getItem(pref); } catch {}
  const lang = [requested, saved, ...(navigator.languages || [navigator.language]).map(l => l.split("-")[0])]
    .find(l => languages.includes(l)) || "en";
  select.value = lang;
  select.onchange = () => {
    try { localStorage.setItem(pref, select.value); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("lang", select.value);
    location.replace(url);
  };
  back.href = "/?lang=" + lang;
  try {
    const [url, y] = JSON.parse(sessionStorage.getItem("matrix-return") || "[]");
    if (url) {
      const previous = new URL(url);
      if (previous.origin === location.origin && previous.pathname === "/") {
        previous.searchParams.set("lang",lang);
        back.href = previous.href;
        back.onclick = () => sessionStorage.setItem("matrix-scroll",String(y));
      }
    }
  } catch {}
  for (const a of document.querySelectorAll('a[href^="https://guide.dramacps.com/"]')) {
    const url = new URL(a.href);
    url.searchParams.set("lang",lang);
    a.href = url.href;
  }
  if (location.hash.startsWith("#lesson-")) {
    history.replaceState(null,"",location.hash.replace("#lesson-", "#"));
  }
  const col = languages.indexOf(lang)-1;
  const tr = key => window.matrixText?.[key]?.[col] ?? key;
  window.courseText = tr;
  if (lang === "zh" || !window.matrixText) return;

  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  const translate = text => text.split(/([\n\t])/).map(part => {
    const key = part.trim();
    return key ? part.replace(key, () => tr(key)) : part;
  }).join("");
  const nodes = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    const node = nodes.currentNode;
    if (node.data === "。") node.data = ".";
    if (!node.parentElement.closest("script, style, #courseLang") && /[\u4e00-\u9fff]/.test(node.data)) {
      let translated = translate(node.data);
      if (node.previousSibling && /[\p{L}\p{N}]/u.test(translated[0])) translated = " " + translated;
      if (node.nextSibling && /[\p{L}\p{N}]/u.test(translated.slice(-1))) translated += " ";
      node.data = translated;
    }
  }
  for (const attr of ["aria-label","alt","placeholder","data-name","title","content"]) {
    for (const node of document.querySelectorAll("["+attr+"]")) {
      const value = node.getAttribute(attr);
      if (/[\u4e00-\u9fff]/.test(value)) node.setAttribute(attr, translate(value));
    }
  }
  document.documentElement.style.setProperty("--tableHint",JSON.stringify(tr("向左滑动查看完整表格  →")));
})();
