const NS = "http://www.w3.org/2000/svg";

export function svgElement(name, attributes = {}, text = "") {
  const element = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  if (text) element.textContent = text;
  return element;
}

export function mapBackground(svg, prefix, width, height) {
  svg.replaceChildren();
  const defs = svgElement("defs");
  const gradient = svgElement("linearGradient", { id: `${prefix}-background`, x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
  gradient.append(
    svgElement("stop", { offset: "0%", "stop-color": "#142b4c" }),
    svgElement("stop", { offset: "52%", "stop-color": "#182743" }),
    svgElement("stop", { offset: "100%", "stop-color": "#332d48" }),
  );
  const nebula = svgElement("radialGradient", { id: `${prefix}-nebula` });
  nebula.append(
    svgElement("stop", { offset: "0%", "stop-color": "#92d9d3", "stop-opacity": ".32" }),
    svgElement("stop", { offset: "55%", "stop-color": "#8263ab", "stop-opacity": ".17" }),
    svgElement("stop", { offset: "100%", "stop-color": "#667caf", "stop-opacity": "0" }),
  );
  defs.append(gradient, nebula);
  svg.append(defs, svgElement("rect", { width, height, fill: `url(#${prefix}-background)` }));
  const layer = svgElement("g", { class: "map-layer" });
  layer.append(
    svgElement("ellipse", { cx: width * .28, cy: height * .32, rx: width * .48, ry: height * .58, fill: `url(#${prefix}-nebula)` }),
    svgElement("ellipse", { cx: width * .75, cy: height * .64, rx: width * .43, ry: height * .5, fill: `url(#${prefix}-nebula)` }),
    svgElement("path", { d: `M 0 ${height * .78} C ${width * .23} ${height * .12}, ${width * .58} ${height * .93}, ${width} ${height * .23}`, fill: "none", stroke: "#8bbac3", "stroke-opacity": ".14", "stroke-width": "1.5" }),
    svgElement("path", { d: `M 0 ${height * .85} C ${width * .31} ${height * .2}, ${width * .62} ${height * .97}, ${width} ${height * .34}`, fill: "none", stroke: "#b1a3d8", "stroke-opacity": ".12", "stroke-width": "1" }),
  );
  for (let i = 0; i < 40; i++) {
    const x = ((i * 193 + 37) % 701) / 701 * width;
    const y = ((i * 89 + 43) % 379) / 379 * height;
    layer.append(svgElement("circle", { cx: x, cy: y, r: i % 9 === 0 ? 1.4 : .7, fill: "#d8edf0", opacity: i % 3 === 0 ? .7 : .32 }));
  }
  svg.append(layer);
  return layer;
}

export function mapMarker(parent, item, width, height, options = {}) {
  const x = item.position.x * width;
  const y = item.position.y * height;
  const radius = options.radius ?? 8;
  const group = svgElement("g", { transform: `translate(${x} ${y})`, class: options.interactive ? "map-marker interactive" : "map-marker" });
  const isWormhole = item.kind === "wormhole";
  const color = isWormhole ? (item.status === "unstable" ? "#ffa8b3" : "#c2aaff")
    : item.kind === "station" ? "#f5cf88" : item.kind === "anomaly" || item.kind === "entropy" ? "#ffa7a0"
      : item.kind === "field" ? "#90d5db" : "#a8e4d2";
  if (options.interactive) group.append(svgElement("circle", { r: Math.max(radius + 5, 48), fill: "transparent", class: "map-hit-area" }));
  if (options.waypoint) group.append(svgElement("circle", { r: radius + 7, fill: "none", stroke: "#ffd587", "stroke-width": "2", "stroke-dasharray": "4 3" }));
  group.append(
    svgElement("circle", { r: radius + 5, fill: color, opacity: ".1" }),
    svgElement("circle", { r: radius, fill: isWormhole ? "none" : color, "fill-opacity": ".65", stroke: color, "stroke-width": isWormhole ? "2.5" : "1.5" }),
  );
  if (isWormhole) group.append(svgElement("ellipse", { rx: radius + 3, ry: radius - 3, fill: "none", stroke: color, "stroke-width": "1.2", transform: "rotate(-35)" }));
  if (options.fog > 0) {
    group.append(
      svgElement("circle", { r: Math.max(2, radius - 2), fill: "#b8b0d1", opacity: .16 + .46 * options.fog }),
      svgElement("path", { d: `M ${-radius * .65} 0 Q 0 ${-radius * .65} ${radius * .65} 0`, fill: "none", stroke: "#f0d7ed", opacity: .45, "stroke-dasharray": "2 3" }),
    );
  }
  if (options.label) {
    group.append(svgElement("text", { x: 0, y: radius + (options.interactive ? 22 : 16), "text-anchor": "middle", class: "map-marker-label" }, options.label));
  }
  parent.append(group);
  return group;
}
