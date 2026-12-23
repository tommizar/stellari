export function createStartMenu({ root, tabs, panel, heading, closeButton, document, onOpen, onSelect = () => {} }) {
  let selected = 0;
  let previousFocus;

  function select(index, focus = false) {
    selected = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === selected));
      tab.tabIndex = i === selected ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", tabs[selected].id);
    heading.textContent = tabs[selected].textContent;
    onSelect(selected);
    if (focus) tabs[selected].focus();
  }

  function open() {
    if (!root.hidden) return;
    previousFocus = document.activeElement;
    onOpen();
    root.hidden = false;
    select(selected, true);
  }

  function close() {
    if (root.hidden) return;
    root.hidden = true;
    previousFocus?.focus();
  }

  tabs.forEach((tab, index) => tab.addEventListener("click", () => select(index, true)));
  closeButton.addEventListener("click", close);
  select(0);

  return {
    isOpen: () => !root.hidden,
    toggle: () => root.hidden ? open() : close(),
    close,
    openSection(index) {
      if (root.hidden) open();
      select(index, true);
    },
    navigate: direction => select(selected + direction, true),
    handleKey(event, { allowTabNavigation = true } = {}) {
      if (event.key !== "Tab" && event.target?.closest("select, input, [data-map-navigation]")) return;
      if (allowTabNavigation && (event.key === "ArrowLeft" || event.key === "ArrowUp")) {
        event.preventDefault();
        select(selected - 1, true);
      } else if (allowTabNavigation && (event.key === "ArrowRight" || event.key === "ArrowDown")) {
        event.preventDefault();
        select(selected + 1, true);
      } else if (event.key === "Tab") {
        const focusable = [...root.querySelectorAll("button, select, input")]
          .filter(element => !element.disabled && element.tabIndex >= 0 && !element.closest("[hidden]"));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    },
  };
}
