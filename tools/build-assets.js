// Build ikon (game-icons.net, CC BY 3.0) + banner PNG untuk profile README.
// Jalankan dari folder everia-mc-github:  node tools/build-assets.js
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const OUT = path.join(__dirname, "..", "profile", "assets");
const ICON_DIR = path.join(OUT, "icons");
fs.mkdirSync(ICON_DIR, { recursive: true });

const GOLD = "#C8A15A";
const AUTHORS = ["lorc", "delapouite", "skoll", "sbed", "carl-olsen", "caro-asercion", "cathelineau", "willdabeast"];
const RAW = "https://raw.githubusercontent.com/game-icons/icons/master";

// nama file output -> kandidat nama ikon (dicoba berurutan)
const ICONS = {
  emblem: ["crossed-swords"],
  about: ["scroll-unfurled"],
  repo: ["locked-chest", "chest"],
  features: ["crossed-swords"],
  boss: ["daemon-skull", "dragon-head"],
  stack: ["cog", "gears"],
  contribute: ["quill-ink", "quill"],
  vein: ["mining"],
  tree: ["wood-axe", "axe-in-stump"],
  replant: ["sprout"],
  mobcatch: ["lasso", "fishing-net"],
  events: ["lightning-storm", "lightning-tree"],
  merchant: ["swap-bag", "shop"],
  rank: ["rank-3", "laurel-crown"],
  afk: ["sands-of-time", "hourglass"],
  booster: ["upgrade", "rocket"],
  redeem: ["key", "ticket"],
  chatgames: ["rolling-dices", "dice-six-faces-five"],
  web: ["world", "globe"],
};

async function fetchIcon(cands) {
  for (const name of cands)
    for (const a of AUTHORS) {
      const r = await fetch(`${RAW}/${a}/${name}.svg`);
      if (r.ok) return { svg: await r.text(), credit: `${a}/${name}` };
    }
  throw new Error("ikon tidak ketemu: " + cands.join(","));
}

const recolor = (svg, color) =>
  svg.replace(/<path d="M0 0h512v512H0z"\/>/, "").replace(/fill="#fff"/g, `fill="${color}"`);

(async () => {
  const credits = {};
  const raw = {};
  for (const [key, cands] of Object.entries(ICONS)) {
    const { svg, credit } = await fetchIcon(cands);
    raw[key] = recolor(svg, GOLD);
    credits[key] = credit;
    fs.writeFileSync(path.join(ICON_DIR, `${key}.svg`), raw[key]);
    console.log("icon", key, "<-", credit);
  }
  fs.writeFileSync(path.join(OUT, "credits.json"), JSON.stringify(credits, null, 2));

  // Kontur ala peta topografi (deterministik)
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const rings = [];
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  for (let k = 0; k < 26; k++) {
    const base = 40 + k * 26;
    let d = "";
    for (let i = 0; i <= 180; i++) {
      const t = (i / 180) * Math.PI * 2;
      const r = base + 14 * Math.sin(3 * t + ph[0] + k * 0.18) + 9 * Math.sin(5 * t + ph[1] - k * 0.11) + 5 * Math.sin(9 * t + ph[2]);
      d += (i ? "L" : "M") + (1010 + r * Math.cos(t) * 1.25).toFixed(1) + " " + (200 + r * Math.sin(t)).toFixed(1);
    }
    rings.push(`<path d="${d}Z" fill="none" stroke="${k % 5 === 0 ? "#3E5A47" : "#25352B"}" stroke-width="${k % 5 === 0 ? 1.4 : 1}"/>`);
  }

  const inline = (svg, attrs) => svg.replace("<svg ", `<svg ${attrs} `);
  const html = `<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=IBM+Plex+Mono:wght@400;500&display=block" rel="stylesheet">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:1280px;height:400px;background:#0E1411;overflow:hidden;font-family:'IBM Plex Mono',monospace}
  .stage{position:relative;width:1280px;height:400px;
    background:radial-gradient(ellipse 60% 90% at 80% 50%,#16221B 0%,#0E1411 70%)}
  .topo,.grain{position:absolute;inset:0}
  .fade{position:absolute;inset:0;background:linear-gradient(90deg,#0E1411 0%,rgba(14,20,17,.92) 38%,rgba(14,20,17,0) 70%)}
  .seal{position:absolute;left:calc(1010px - 70px);top:130px;width:140px;height:140px;opacity:.9;
    filter:drop-shadow(0 0 18px rgba(200,161,90,.25))}
  .frame{position:absolute;inset:18px;border:1px solid #3A3222}
  .frame::before,.frame::after{content:"";position:absolute;width:22px;height:22px;border:solid ${GOLD}}
  .frame::before{left:-1px;top:-1px;border-width:2px 0 0 2px}
  .frame::after{right:-1px;bottom:-1px;border-width:0 2px 2px 0}
  .content{position:absolute;left:84px;top:0;height:400px;display:flex;flex-direction:column;justify-content:center}
  .eyebrow{display:flex;align-items:center;gap:14px;color:#8C9A8F;font-size:14px;letter-spacing:.32em;text-transform:uppercase}
  .eyebrow svg{width:26px;height:26px}
  h1{font-family:'Cinzel',serif;font-weight:800;font-size:118px;line-height:1;letter-spacing:.06em;
     color:#EDE3CC;margin:18px 0 6px;text-shadow:0 2px 0 #000}
  h1 span{color:${GOLD};font-size:.42em;letter-spacing:.18em;margin-left:22px;vertical-align:.95em}
  .rule{width:420px;height:1px;background:linear-gradient(90deg,${GOLD},transparent);margin:18px 0 20px}
  .meta{display:flex;gap:28px;color:#B9B19C;font-size:16px;letter-spacing:.04em}
  .meta b{color:${GOLD};font-weight:500}
</style></head><body><div class="stage">
  <svg class="topo" viewBox="0 0 1280 400">${rings.join("")}</svg>
  <div class="fade"></div>
  ${inline(raw.emblem, 'class="seal"')}
  <svg class="grain" viewBox="0 0 1280 400"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .05 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>
  <div class="frame"></div>
  <div class="content">
    <div class="eyebrow">Minecraft Survival RPG</div>
    <h1>Everia<span>MC</span></h1>
    <div class="rule"></div>
    <div class="meta"><span><b>/</b> Java + Bedrock</span><span><b>/</b> Custom bosses</span><span><b>/</b> everiamc.com</span></div>
  </div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, "banner.html"), html);

  const browser = await chromium.launch({ channel: "msedge" }).catch(() => chromium.launch({ channel: "chrome" }));
  const page = await browser.newPage({ viewport: { width: 1280, height: 400 }, deviceScaleFactor: 2 });
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, "banner.png") });
  await browser.close();
  console.log("banner OK");
})().catch((e) => { console.error(e); process.exit(1); });
