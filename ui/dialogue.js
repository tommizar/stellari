export function createDialogue(root) {
  const tag = root.querySelector("[data-dialogue-tag]");
  const text = root.querySelector("[data-dialogue-text]");
  const indicator = root.querySelector("[data-dialogue-indicator]");
  let pages = [];
  let page = 0;
  function render() {
    tag.textContent = `[${root.dataset.tag}]`;
    text.textContent = pages[page];
    indicator.textContent = page + 1 < pages.length ? "A: continua · B: chiudi" : "A / B: chiudi";
  }
  return {
    open(label, content) {
      if (!content.length || content.some(item => typeof item !== "string" || !item.trim())) throw new Error("Dialogo vuoto");
      root.dataset.tag = label;
      pages = [...content];
      page = 0;
      root.hidden = false;
      render();
    },
    isOpen: () => !root.hidden,
    close() { root.hidden = true; },
    advance() {
      if (root.hidden) return false;
      if (++page >= pages.length) root.hidden = true;
      else render();
      return true;
    },
  };
}
