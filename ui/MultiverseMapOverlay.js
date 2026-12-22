import { explorationPercent, explorationState } from "../world/generated/navigation.js";
import { mapBackground, mapMarker, svgElement } from "./map-art.js";

const stateLabel = { unexplored: "potenziale non eccitato", in_progress: "in esplorazione", complete: "completato" };
const featureLabel = { wormhole: "Wormhole", station: "Stazione", anomaly: "Anomalia", field: "Regione di campo", poi: "Punto d'interesse", entropy: "Traccia entropica" };

export class MultiverseMapOverlay {
  constructor({ root, store }) {
    this.root = root;
    this.store = store;
    this.svg = root.querySelector("#multiverse-svg");
    this.breadcrumb = root.querySelector("#map-breadcrumb");
    this.details = root.querySelector("#map-details");
    this.route = root.querySelector("#map-route");
    this.back = root.querySelector("#map-back");
    this.setRoute = root.querySelector("#map-set-route");
    this.clearRoute = root.querySelector("#map-clear-route");
    this.travel = root.querySelector("#map-travel");
    this.path = [store.world];
    this.selected = store.world;
    this.back.addEventListener("click", () => {
      if (this.path.length <= 1) return;
      this.path.pop();
      this.selected = this.path[this.path.length - 1];
      this.render();
    });
    this.setRoute.addEventListener("click", () => store.setWaypoint(this.selected.id));
    this.clearRoute.addEventListener("click", () => store.setWaypoint(null));
    this.travel?.addEventListener("click", () => {
      if (this.selected.kind !== "planet") return;
      const system = this.path.find(item => item.kind === "system");
      const universe = this.path.find(item => item.kind === "universe");
      if (!system || !universe) return;
      this.root.dispatchEvent(new CustomEvent("stellari-travel", {
        detail: { universeId: universe.id, systemId: system.id, planetId: this.selected.id },
      }));
    });
    store.subscribe(() => this.render());
    this.render();
  }

  render() {
    const node = this.path[this.path.length - 1];
    this.breadcrumb.textContent = this.path.map(item => item.name).join(" / ");
    this.back.disabled = this.path.length === 1;
    this.setRoute.disabled = this.selected.id === this.store.world.id;
    if (this.travel) this.travel.disabled = this.selected.kind !== "planet";
    this.clearRoute.disabled = this.store.data.waypoint === null;
    const waypoint = this.store.data.waypoint && this.store.index.get(this.store.data.waypoint);
    this.route.textContent = waypoint ? `Waypoint: ${waypoint.name} · rotta cartografica, salto non ancora disponibile` : "Nessun waypoint impostato.";
    if (["multiverse", "universe", "system", "planet"].includes(this.selected.kind)) {
      const percent = explorationPercent(this.selected, this.store.data);
      this.details.textContent = `${this.selected.name} · ${percent}% · ${stateLabel[explorationState(percent)]}${this.selected.biome ? ` · ${this.selected.biome}` : ""}`;
    } else {
      const status = this.selected.status === "active" ? " · attivo" : this.selected.status === "unstable" ? " · instabile" : "";
      this.details.textContent = `${featureLabel[this.selected.kind]}: ${this.selected.name}${status}`;
    }

    const layer = mapBackground(this.svg, "multiverse", 720, 380);
    if (node.kind === "system") {
      for (const [rx, ry] of [[115, 64], [180, 105], [245, 145]]) {
        layer.append(svgElement("ellipse", { cx: 360, cy: 190, rx, ry, fill: "none", stroke: "#b2ddd5", "stroke-opacity": ".18", "stroke-width": "1.5" }));
      }
      layer.append(svgElement("circle", { cx: 360, cy: 190, r: 12, fill: "#f7de9b", opacity: ".55" }));
    } else if (node.kind === "planet") {
      layer.append(
        svgElement("circle", { cx: 360, cy: 190, r: 157, fill: "#8bbbd0", opacity: ".08" }),
        svgElement("circle", { cx: 360, cy: 190, r: 142, fill: "#4c8b87", opacity: ".35", stroke: "#b2e2d5", "stroke-width": "2" }),
        svgElement("path", { d: "M 239 168 Q 318 99 393 158 T 490 157 M 236 210 Q 307 252 375 198 T 487 220", fill: "none", stroke: "#b6dfbc", "stroke-opacity": ".32", "stroke-width": "16" }),
      );
    }
    const children = node.kind === "multiverse" ? node.universes : node.kind === "universe" ? node.systems : node.kind === "system" ? node.planets : [];
    const features = node.kind === "multiverse" ? [] : node.features;
    const items = [...children, ...features];
    const context = this.store.getContext();
    const inCurrentView = (node.kind === "system" && node.id === context.systemId && context.scale === "system") ||
      (node.kind === "planet" && node.id === context.planetId && ["planet", "micro"].includes(context.scale)) ||
      (node.kind === "universe" && node.id === context.universeId && context.scale === "universe");
    const target = items.find(item => item.id === this.store.data.waypoint);
    if (inCurrentView && target) {
      layer.append(svgElement("line", {
        x1: context.position.x * 720, y1: context.position.y * 380,
        x2: target.position.x * 720, y2: target.position.y * 380,
        stroke: "#ffd587", "stroke-width": "2", "stroke-dasharray": "7 6",
      }));
    }
    const interactive = [];
    for (const item of items) {
      const isNode = ["universe", "system", "planet"].includes(item.kind);
      const percent = isNode ? explorationPercent(item, this.store.data) : null;
      const label = isNode ? `${item.name} · ${percent}%` : item.name;
      const marker = mapMarker(layer, item, 720, 380, {
        radius: item.kind === "universe" ? 35 : item.kind === "system" ? 23 : item.kind === "planet" ? 18 : item.kind === "wormhole" ? 13 : 9,
        fog: percent === null ? 0 : 1 - percent / 100,
        label,
        interactive: true,
        waypoint: item.id === this.store.data.waypoint,
      });
      marker.setAttribute("role", "button");
      marker.setAttribute("tabindex", "0");
      marker.setAttribute("data-map-navigation", "");
      marker.setAttribute("data-map-id", item.id);
      marker.setAttribute("aria-label", `${label}${item.status ? `, ${item.status === "active" ? "attivo" : "instabile"}` : ""}`);
      marker.addEventListener("click", () => this.activate(item));
      marker.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
          this.activate(item, true);
        } else if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) {
          event.preventDefault();
          event.stopPropagation();
          const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
          interactive[(interactive.indexOf(marker) + direction + interactive.length) % interactive.length]?.focus();
        }
      });
      interactive.push(marker);
    }
  }

  activate(item, focus = false) {
    this.selected = item;
    if (["universe", "system", "planet"].includes(item.kind)) this.path.push(item);
    this.render();
    if (focus) {
      const markers = [...this.svg.querySelectorAll("[data-map-id]")];
      (markers.find(marker => marker.getAttribute("data-map-id") === item.id) || markers[0] || this.back).focus();
    }
  }
}
