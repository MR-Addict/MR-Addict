import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "build", "charts");
const profileUser = process.env.PROFILE_USER || (process.env.GITHUB_REPOSITORY || "MR-Addict/MR-Addict").split("/")[0];
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

const fmt = new Intl.NumberFormat("en-US");

// Each character is a two-pixel tile. Keep the sprite anchored at its paws.
const cat = [
  "#.....#.....",
  "##...##.....",
  "#######.....",
  "#o###o#.....",
  "###w###.....",
  ".#####......",
  "..#ww##.....",
  "..#ww###..##",
  ".##ww###..#.",
  ".##########.",
];

function renderCat(x, y, width) {
  const colors = { "#": "#ed8444", o: "#182940", w: "#fff1ce" };
  const flip = x > width - 24;
  const origin = Math.max(0, Math.min(width - 24, (flip ? width - x : x) - 7));
  const tiles = cat.flatMap((row, i) => [...row].map((tile, j) => tile === "." ? "" :
    `<rect class="${tile === 'o' ? 'eye' : j >= 10 ? 'tail' : 'fur'}" x="${2 * j}" y="${2 * i}" width="2" height="2" fill="${colors[tile]}"/>`
  ));
  return `<g transform="translate(${flip ? width - origin : origin} ${y - 20}) scale(${flip ? -1 : 1} 1)">${tiles.join("")}</g>`;
}

function renderContributions(years, dark) {
  const span = 53 * 6;
  const width = years.length * span;
  const ground = 140;
  const weeks = years.flatMap(item => item.weekly);
  const peak = Math.max(...weeks);
  const summit = weeks.indexOf(peak);
  const orb = summit < weeks.length / 2 ? width - 118 : 118;
  const total = years.reduce((sum, item) => sum + item.total, 0);

  // Stable scenery: daily updates only change the buildings and the cat.
  const hills = [0, 1].map(layer => {
    let d = `M0 ${ground}`;
    for (let x = 0; x < width; x += 6) {
      const t = x + layer * 180;
      const wave = 15 * Math.sin(t / 63) + 7 * Math.cos(t / 23) + 3 * Math.sin(t / 9);
      d += `V${90 + layer * 22 + 3 * Math.round(wave / 3)}h6`;
    }
    return `<path class="ridge${layer}" d="${d}V${ground}Z"/>`;
  });
  const stars = Array.from({ length: 36 }, (_, i) => {
    const x = (i * 137 + 31) % width;
    const y = 9 + (i * 31 + i * i) % 57;
    if (Math.abs(x - orb) < 30 || Math.abs(x - summit * 6) < 26) return "";
    return `<path d="M${x} ${y}h2v2h-2Z${i % 5 ? "" : "m-3 0h8v2h-8Zm3-3h2v8h-2Z"}"/>`;
  });

  const clouds = [77, 305, 518, 708, 875].map((x, i) => {
    if (Math.abs(x - orb) < 92 || Math.abs(x - summit * 6) < 70) return "";
    return `<path transform="translate(${x} ${22 + i * 19 % 32})" fill="#fff" d="M-36 8h8V2h12v-8h6v-6H8v6h6V4h14v4h8v6h-72Z"/>`;
  });
  const windows = ["", "", ""];
  let skyline = `M0 ${ground}`;
  let roof = ground;
  weeks.forEach((count, i) => {
    // A square-root scale keeps quieter weeks visible next to large spikes.
    const height = count ? 4 * Math.ceil(26 * Math.sqrt(count / peak)) : 0;
    const y = ground - height;
    if (i === summit) roof = y;
    skyline += `V${y}h6`;
    for (let floor = 1; floor < height / 4; floor++) {
      const seed = (i * 37 + floor * 17 + i * floor * 13) % 41;
      if (seed < 16) windows[seed < 2 ? 1 : seed < 4 ? 2 : 0] += `M${i * 6 + 2} ${ground - floor * 4}h2v2h-2Z`;
    }
  });
  const labels = years.map(({year, total}, i) =>
    `<text x="${span * (i + 0.5)}" y="168">${year} · <tspan>${fmt.format(total)}</tspan></text>`
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="180" viewBox="0 0 ${width} 180" role="img" aria-labelledby="title">
  <title id="title">近三年 GitHub 贡献共 ${fmt.format(total)} 次，楼高表示每周贡献量</title>
  <style>
    text { font: 17px SFMono-Regular, Consolas, monospace; text-anchor: middle; fill: #596675; }
    tspan { fill: #20384b; font-weight: 600; }
    ${dark ? `
      text { fill: #9baebf; }
      tspan { fill: #e0f5ee; }
      .sky { fill: #1c3454; }
      .ridge0 { fill: #284765; }
      .ridge1 { fill: #35627a; }
      .city { fill: #091722; }
    ` : `
      .sky { fill: #ddf4ff; }
      .ridge0 { fill: #b4e5e2; }
      .ridge1 { fill: #74c2bc; }
      .city { fill: #244860; }
    `}
    @keyframes pulse { to { opacity: .22; } }
    @keyframes blink { 48%, 52% { fill: #ed8444; } }
    @keyframes flick { 80%, 90% { transform: translateY(2px); } }
    @media (prefers-reduced-motion: no-preference) {
      .stars path:nth-child(3n) { animation: pulse 2.8s ease-in-out infinite alternate; }
      .stars path:nth-child(3n+1) { animation: pulse 4s -3s ease-in-out infinite alternate; }
      .lights { animation: pulse 5s infinite alternate; }
      .lights.late { animation-delay: -6s; }
      .eye { animation: blink 5s steps(1) infinite; }
      .tail { animation: flick 3s steps(1) infinite; }
    }
  </style>
  <g shape-rendering="crispEdges">
    <rect class="sky" width="${width}" height="142"/>
    ${dark ? `<g class="stars" fill="#bddce9">${stars.join('')}</g>
    <path fill="#fff0bd" transform="translate(${orb} 20)" d="M-4 0v4h-4v13h4v6h6v4h14v-4h4v6h-4v5h-6v4H-7v-4h-6v-5h-4v-6h-3V11h4V6h5V2h4V0Z"/>` : `${clouds.join('')}
    <path fill="#ffbc57" transform="translate(${orb} 20)" d="M-8 0h16v3h6v5h3v5h3v14h-3v5h-3v5H8v3H-8v-3h-6v-5h-3v-5h-3V13h3V8h3V3h6Z"/>`}
    ${hills.join("\n    ")}
    <path class="city" d="${skyline}V${ground + 2}H0Z"/>
    <path fill="#7de5cc" d="${windows[0]}"/>
    <path class="lights" fill="#ffda88" d="${windows[1]}"/>
    <path class="lights late" fill="#ffb779" d="${windows[2]}"/>
    ${peak ? renderCat(summit * 6 + 3, roof, width) : ""}
  </g>
  ${labels.join("\n  ")}
</svg>
`;
}

async function fetchContributions(user, years) {
  if (!token) {
    throw new Error("Missing GITHUB_TOKEN (or GH_TOKEN) environment variable");
  }
  const aliases = years
    .map(
      (year, index) =>
        `y${index}: contributionsCollection(from: "${year}-01-01T00:00:00Z", to: "${year}-12-31T23:59:59Z") { contributionCalendar { totalContributions weeks { contributionDays { contributionCount date } } } }`,
    )
    .join("\n      ");
  const query = `query($login: String!) {
    user(login: $login) {
      ${aliases}
    }
  }`;
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "MR-Addict-profile-charts",
    },
    body: JSON.stringify({ query, variables: { login: user } }),
  });
  const payload = await response.json();
  if (!response.ok || payload.errors) {
    throw new Error(`GitHub GraphQL request failed: ${JSON.stringify(payload.errors || payload)}`);
  }
  const calendarOwners = payload.data.user;
  return years.map((year, index) => {
    const calendar = calendarOwners[`y${index}`].contributionCalendar;
    // Align Jan 1 across years, with a short last week at the end of December.
    const weekly = Array(53).fill(0);
    const start = Date.UTC(year, 0, 1);
    for (const week of calendar.weeks) {
      for (const day of week.contributionDays) {
        if (!day.date.startsWith(`${year}-`)) continue;
        const index = Math.floor((Date.parse(day.date) - start) / 604800000);
        weekly[index] += day.contributionCount;
      }
    }
    return { year, total: calendar.totalContributions, weekly };
  });
}

async function main() {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const years = [currentYear - 2, currentYear - 1, currentYear];
  const contributions = await fetchContributions(profileUser, years);

  fs.mkdirSync(outDir, { recursive: true });
  for (const dark of [false, true]) {
    const name = dark ? "contributions-dark.svg" : "contributions.svg";
    fs.writeFileSync(path.join(outDir, name), renderContributions(contributions, dark));
    console.log(`Generated ${name} for @${profileUser}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
