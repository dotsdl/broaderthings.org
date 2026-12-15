/* Draws ```mermaid blocks (layouts/_markup/render-codeblock-mermaid.html) with colors taken from
   the theme's custom properties, and redraws them when the light/dark theme changes. */
import mermaid from "{{ "vendor/mermaid-12.4.1/mermaid.esm.min.mjs" | relURL }}";

const figures = [...document.querySelectorAll("figure.diagram")];
const root = document.documentElement;
let run = 0;

function palette() {
  const css = getComputedStyle(root);
  const v = (name) => css.getPropertyValue(name).trim();
  const dark = css.colorScheme.includes("dark");
  return {
    darkMode: dark,
    background: v("--bg"),
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontSize: "15px",
    textColor: v("--fg"),
    primaryColor: v("--mint-soft"),
    primaryTextColor: v("--fg"),
    primaryBorderColor: v("--mint"),
    secondaryColor: v("--bg-raised"),
    secondaryTextColor: v("--fg"),
    secondaryBorderColor: v("--border"),
    tertiaryColor: v("--code-bg"),
    tertiaryTextColor: v("--fg"),
    tertiaryBorderColor: v("--border"),
    lineColor: v("--muted"),
    clusterBkg: v("--bg-raised"),
    clusterBorder: v("--border"),
    titleColor: v("--muted"),
    edgeLabelBackground: v("--bg"),
    labelBackground: v("--bg"),
    nodeTextColor: v("--fg"),
    // state diagrams: start/end markers and composite-state headers
    specialStateColor: v("--gold"),
    altBackground: v("--code-bg"),
  };
}

async function draw() {
  const n = ++run;
  mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "base", themeVariables: palette() });
  for (const [i, fig] of figures.entries()) {
    const src = fig.querySelector(".diagram-src");
    try {
      const { svg } = await mermaid.render(`diagram-${i}-${n}`, src.textContent);
      if (n !== run) return; // a newer theme change started a fresh pass
      let out = fig.querySelector(".diagram-out");
      if (!out) {
        out = document.createElement("div");
        out.className = "diagram-out";
        fig.append(out);
      }
      out.innerHTML = svg;
      // Mermaid scales a diagram down to fit; stop at 75% of its drawn size so labels stay
      // readable, and let the box scroll sideways beyond that.
      const el = out.querySelector("svg");
      const natural = parseFloat(el?.style.maxWidth);
      if (natural) el.style.minWidth = `${Math.round(natural * 0.75)}px`;
      src.hidden = true;
    } catch (err) {
      src.hidden = false; // leave the source readable
      console.warn("diagram", i, err);
    }
  }
}

draw();
new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);
