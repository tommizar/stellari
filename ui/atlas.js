import { CREATURES } from "../creatures/generated/catalog.js";
import { SpriteRegistry } from "../creatures/generated/sprites/SpriteRegistry.js";

export function createAtlas({ document, root }) {
  const registry = new SpriteRegistry();
  const list = root.querySelector("#atlas-list");
  const preview = root.querySelector("#atlas-preview");
  const title = root.querySelector("#atlas-creature-name");
  const description = root.querySelector("#atlas-description");
  const view = root.querySelector("#atlas-view");
  const animation = root.querySelector("#atlas-animation");
  const status = root.querySelector("#atlas-status");
  let selected = CREATURES[0];
  let frame = 0;
  let previousTime = 0;
  const buttons = new Map();
  const thumbnails = [];
  let thumbnailIndex = 0;

  function report(error) {
    console.error("Errore di rendering Atlante", error);
    status.textContent = "Impossibile disegnare uno sprite. Consulta la console per i dettagli.";
  }

  function render() {
    title.textContent = `${selected.id} ${selected.name} · ${selected.type}`;
    description.textContent = `${selected.originPlanet} · ${selected.habitatBiome}. ${selected.description}`;
    preview.setAttribute("aria-label", `${selected.name}: anteprima ${view.selectedOptions[0].textContent}`);
    registry.draw(preview, selected.id, { view: view.value, animation: animation.value, frame }).catch(report);
  }

  for (const creature of CREATURES) {
    const button = document.createElement("button");
    const icon = document.createElement("canvas");
    const label = document.createElement("span");
    button.type = "button";
    button.className = "atlas-creature";
    button.setAttribute("aria-pressed", String(creature.id === selected.id));
    icon.className = "atlas-thumbnail";
    icon.setAttribute("aria-hidden", "true");
    label.textContent = `${creature.id} ${creature.name}`;
    button.append(icon, label);
    button.addEventListener("click", () => {
      buttons.get(selected.id).setAttribute("aria-pressed", "false");
      selected = creature;
      button.setAttribute("aria-pressed", "true");
      frame = 0;
      render();
    });
    buttons.set(creature.id, button);
    list.append(button);
    thumbnails.push({ icon, id: creature.id });
  }
  view.addEventListener("change", () => { frame = 0; render(); });
  animation.addEventListener("change", () => { frame = 0; render(); });
  render();

  return {
    tick(time) {
      if (!root.hidden && thumbnailIndex < thumbnails.length) {
        const end = Math.min(thumbnailIndex + 4, thumbnails.length);
        while (thumbnailIndex < end) {
          const { icon, id } = thumbnails[thumbnailIndex++];
          registry.draw(icon, id, { view: "thumbnail" }).catch(report);
        }
      }
      if (root.hidden || time - previousTime < 220) return;
      previousTime = time;
      frame = (frame + 1) % 4;
      render();
    },
  };
}
