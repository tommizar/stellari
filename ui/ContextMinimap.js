import { explorationPercent } from "../world/generated/navigation.js";
import { mapBackground, mapMarker, svgElement } from "./map-art.js";
import { universeObjects, UNIVERSE_SIZE } from "../world/universe.js";

export class ContextMinimap {
  constructor({ root, store }) {
    this.root = root;
    this.store = store;
    this.svg = root.querySelector("#minimap-svg");
    this.title = root.querySelector("#minimap-title");
    this.route = root.querySelector("#minimap-route");
    this.toggle = root.querySelector("#minimap-toggle");
    this.lastDraw = 0;
    this.toggle.addEventListener("click", () => {
      const modes = ["full", "compact", "hidden"];
      store.setMinimap(modes[(modes.indexOf(store.data.minimap) + 1) % modes.length]);
    });
    store.subscribe(() => this.render());
    this.render();
  }

  tick(time) {
    if (time - this.lastDraw < 160) return;
    this.lastDraw = time;
    if (this.store.data.minimap !== "hidden") this.render();
  }

  render() {
    const { store, root, svg } = this;
    const mode = store.data.minimap;
    root.dataset.mode = mode;
    this.toggle.textContent = mode === "full" ? "Riduci" : mode === "compact" ? "Nascondi" : "Mostra";
    this.toggle.setAttribute("aria-label", mode === "hidden" ? "Mostra minimappa" : mode === "compact" ? "Nascondi minimappa" : "Riduci minimappa");
    svg.toggleAttribute("hidden", mode === "hidden");
    this.route.hidden = mode === "hidden";
    const context = store.getContext();
    const location = context.scale === "universe" ? store.universe() : context.scale === "system" ? store.system() : store.planet();
    this.title.textContent = `${location.name} · ${explorationPercent(location, store.data)}%`;
    const waypoint = store.data.waypoint && store.index.get(store.data.waypoint);
    this.route.textContent = waypoint ? `Rotta: ${waypoint.name}` : "Nessuna rotta";
    if (mode === "hidden") return;
    const layer = mapBackground(svg, "mini", 220, 124);
    let items;
    if (context.scale === "universe") {
      items = universeObjects(context.universeId).map(object => ({
        ...(object.kind === "planet" ? store.index.get(object.id) : object),
        position: { x: object.x / UNIVERSE_SIZE.width, y: object.y / UNIVERSE_SIZE.height },
      }));
    } else if (context.scale === "system") {
      items = [...store.system().planets, ...store.system().features];
      layer.append(svgElement("ellipse", { cx: 110, cy: 62, rx: 66, ry: 35, fill: "none", stroke: "#bcdcd8", "stroke-opacity": ".22", "stroke-dasharray": "3 5" }));
    } else {
      items = store.planet().features;
      layer.append(
        svgElement("path", { d: "M 3 95 Q 68 31 130 74 T 220 38", fill: "none", stroke: "#8fd4aa", "stroke-opacity": ".4", "stroke-width": "10" }),
        svgElement("path", { d: "M 2 82 Q 47 53 89 68 T 160 52", fill: "none", stroke: "#f5a1a1", "stroke-opacity": ".38", "stroke-dasharray": "3 5" }),
      );
    }
    const target = items.find(item => item.id === store.data.waypoint);
    if (target) {
      layer.append(svgElement("line", {
        x1: context.position.x * 220, y1: context.position.y * 124,
        x2: target.position.x * 220, y2: target.position.y * 124,
        stroke: "#ffd587", "stroke-width": "1.5", "stroke-dasharray": "4 3",
      }));
    }
    for (const item of items) {
      const isNode = "planets" in item || "systems" in item || "biome" in item;
      mapMarker(layer, item, 220, 124, {
        radius: item.kind === "wormhole" ? 5 : 4,
        waypoint: item.id === store.data.waypoint,
        fog: isNode ? 1 - explorationPercent(item, store.data) / 100 : 0,
        label: isNode && mode === "full" ? `${item.name} ${explorationPercent(item, store.data)}%` : "",
      });
    }
    const player = context.position;
    const x = Math.max(0, Math.min(1, player.x)) * 220;
    const y = Math.max(0, Math.min(1, player.y)) * 124;
    layer.append(
      svgElement("circle", { cx: x, cy: y, r: 8, fill: "none", stroke: "#fff2af", "stroke-opacity": ".55" }),
      svgElement("path", { d: `M ${x} ${y - 5} L ${x + 4} ${y + 4} L ${x} ${y + 2} L ${x - 4} ${y + 4} Z`, fill: "#fff2af" }),
    );
  }
}
