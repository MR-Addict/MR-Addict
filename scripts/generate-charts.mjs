import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "build", "charts");
const profileUser = process.env.PROFILE_USER || (process.env.GITHUB_REPOSITORY || "MR-Addict/MR-Addict").split("/")[0];
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

const FONT = `"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",system-ui,-apple-system,"Segoe UI",sans-serif`;
const MONO = `"SFMono-Regular",Consolas,"Liberation Mono",Menlo,monospace`;

const STYLE = `
  text { font-family: ${FONT}; }
  .n { font-family: ${MONO}; font-variant-numeric: tabular-nums; }
  .bg { fill: #f3f8f5; }
  .panel { fill: #ffffff; }
  .border { stroke: #c6e0d4; }
  .track { fill: #e6f1eb; }
  .gridline { stroke: #d7e9e1; }
  .text { fill: #0b2230; }
  .muted { fill: #5d7b80; }
  .mint { fill: #1b8f78; }
  .mint-soft { fill: #8fd4bf; }
  .coral { fill: #e4572e; }
  .cream { fill: #c58a16; }
  @media (prefers-color-scheme: dark) {
    .bg { fill: #09141e; }
    .panel { fill: #0e1d2c; }
    .border { stroke: #244355; }
    .track { fill: #142a3a; }
    .gridline { stroke: #1c3648; }
    .text { fill: #eef8f4; }
    .muted { fill: #82a5a8; }
    .mint { fill: #a6f7c9; }
    .mint-soft { fill: #2b6b62; }
    .coral { fill: #fc6741; }
    .cream { fill: #ffd98a; }
  }
`;

const fmt = new Intl.NumberFormat("en-US");
const esc = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]);

function monthDay(date) {
  return `${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
}

function renderContributions({ user, years, updatedAt }) {
  const W = 880;
  const H = 336;
  const outerX = 6;
  const outerY = 6;
  const outerW = W - 12;
  const outerH = H - 12;
  const baseline = 258;
  const blockH = 9;
  const blockGap = 2;
  const blockCount = 14;
  const barMaxH = blockCount * blockH + (blockCount - 1) * blockGap;
  const topLimit = baseline - barMaxH;
  const current = years[years.length - 1];
  const maxYear = Math.max(...years.map((item) => item.total), 1);
  const total = years.reduce((sum, item) => sum + item.total, 0);
  const maxMonth = Math.max(...current.monthly, 1);
  const peakMonth = current.monthly.indexOf(maxMonth);
  const yearsLabel = `${years[0].year} — ${current.year}`;
  const monthSlot = 272 / 12;
  const monthBarW = 13;
  const monthMaxH = 116;
  const monthTop = baseline - monthMaxH;

  const yearPalette = ["mint-soft", "mint", "coral"];
  const bars = years
    .map((item, index) => {
      const cx = 132 + index * 145;
      const tone = index === years.length - 1 ? "coral" : yearPalette[index % yearPalette.length];
      const labelTone = index === years.length - 1 ? "coral" : "mint";
      const blocks = Math.max(1, Math.round((item.total / maxYear) * blockCount));
      const stackTop = baseline - (blocks * blockH + (blocks - 1) * blockGap);
      const rects = [];
      for (let i = 0; i < blocks; i += 1) {
        const y = baseline - (i + 1) * blockH - i * blockGap;
        rects.push(`<rect x="${cx - 34}" y="${y}" width="68" height="${blockH}" rx="2" class="${tone}" />`);
      }
      return `
    <rect x="${cx - 34}" y="${topLimit}" width="68" height="${barMaxH}" rx="8" class="track" />
    ${rects.join("\n    ")}
    <text x="${cx}" y="${stackTop - 10}" text-anchor="middle" font-size="18" font-weight="800" class="n ${labelTone}">${fmt.format(item.total)}</text>
    <text x="${cx}" y="278" text-anchor="middle" font-size="13" font-weight="700" class="text n">${item.year}</text>`;
    })
    .join("\n");

  const monthlyBars = current.monthly
    .map((value, index) => {
      const x = 556 + index * monthSlot + (monthSlot - monthBarW) / 2;
      const height = value > 0 ? Math.max(4, Math.round((value / maxMonth) * monthMaxH)) : 2;
      const y = baseline - height;
      const tone = index === peakMonth ? "coral" : "mint";
      const peakLabel =
        index === peakMonth && value > 0
          ? `<text x="${x + monthBarW / 2}" y="${y - 6}" text-anchor="middle" font-size="10" font-weight="800" class="n coral">${fmt.format(value)}</text>`
          : "";
      return `
    <rect x="${x}" y="${y}" width="${monthBarW}" height="${height}" rx="3" class="${tone}" />${peakLabel}
    <text x="${x + monthBarW / 2}" y="276" text-anchor="middle" font-size="9" class="muted n">${index + 1}</text>`;
    })
    .join("\n");

  const gridlines = [0.25, 0.5, 0.75]
    .map((ratio) => {
      const y = Math.round(baseline - ratio * 116);
      return `<line x1="556" y1="${y}" x2="828" y2="${y}" class="gridline" stroke-width="1" stroke-dasharray="2 5" />`;
    })
    .join("\n    ");

  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="近三年 GitHub 贡献趋势">
  <style>${STYLE}</style>
  <rect x="${outerX}" y="${outerY}" width="${outerW}" height="${outerH}" rx="18" class="bg border" stroke-width="2" />

  <rect x="40" y="33" width="8" height="8" class="mint" />
  <rect x="50" y="33" width="8" height="8" class="mint" />
  <rect x="40" y="43" width="8" height="8" class="mint" />
  <rect x="50" y="43" width="8" height="8" class="coral" />
  <text x="72" y="45" font-size="19" font-weight="800" class="text">近三年 GitHub 贡献</text>
  <text x="72" y="66" font-size="11" class="muted">${yearsLabel} · 每年 1 月 1 日至 12 月 31 日</text>
  <text x="840" y="45" text-anchor="end" font-size="12" class="muted">三年合计 <tspan class="n mint" font-weight="800">${fmt.format(total)}</tspan></text>

  <rect x="34" y="88" width="486" height="204" rx="14" class="panel border" stroke-width="1.5" />
  <rect x="538" y="88" width="308" height="204" rx="14" class="panel border" stroke-width="1.5" />

  ${bars}

  <text x="556" y="114" font-size="12" font-weight="800" class="text">${current.year} 月度贡献</text>
  <text x="828" y="114" text-anchor="end" font-size="10" class="muted">峰值 ${peakMonth + 1} 月 · <tspan class="n">${fmt.format(maxMonth)}</tspan> 次</text>
  ${gridlines}
  <line x1="552" y1="${baseline}" x2="832" y2="${baseline}" class="gridline" stroke-width="1.5" />
  ${monthlyBars}

  <text x="40" y="318" font-size="11" class="muted">Cael · @${esc(user)}</text>
  <text x="840" y="318" text-anchor="end" font-size="11" class="muted">${current.year} 截至 ${monthDay(updatedAt)} · 每日自动更新</text>
</svg>
`;
}

function renderDomains(config, user) {
  const W = 880;
  const H = 364;
  const outerX = 6;
  const outerY = 6;
  const outerW = W - 12;
  const outerH = H - 12;
  const categories = config.categories;
  const totalProjects = categories.reduce((sum, category) => sum + category.projects.length, 0);
  const maxCount = Math.max(...categories.map((category) => category.projects.length), 1);
  const slotSize = 14;
  const slotGap = 5;
  const slotsStartX = 486;
  const rowStartY = 86;
  const rowH = 68;
  const rowGap = 10;

  const rows = categories
    .map((category, index) => {
      const y = rowStartY + index * (rowH + rowGap);
      const count = category.projects.length;
      const tone = category.tone;
      const preview = category.projects
        .slice(0, 3)
        .map((project) => project.name)
        .join(" · ");
      const more = count > 3 ? " 等" : "";
      const slots = Array.from({ length: maxCount }, (_, slot) => {
        const x = slotsStartX + slot * (slotSize + slotGap);
        return `<rect x="${x}" y="${y + 27}" width="${slotSize}" height="${slotSize}" rx="3" class="${slot < count ? tone : "track"}" />`;
      }).join("\n    ");
      return `
  <rect x="34" y="${y}" width="812" height="${rowH}" rx="14" class="panel border" stroke-width="1.5" />
  <rect x="54" y="${y + 17}" width="10" height="10" class="${tone}" />
  <rect x="66" y="${y + 17}" width="4" height="10" class="${tone}" opacity="0.45" />
  <text x="82" y="${y + 28}" font-size="16" font-weight="800" class="text">${esc(category.name)}</text>
  <text x="82" y="${y + 49}" font-size="11" class="muted">${esc(preview + more)}</text>
  ${slots}
  <text x="828" y="${y + 39}" text-anchor="end" font-size="26" font-weight="800" class="n ${tone}">${count}</text>
  <text x="828" y="${y + 56}" text-anchor="end" font-size="10" class="muted">个项目</text>`;
    })
    .join("\n");

  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="代表项目领域分布">
  <style>${STYLE}</style>
  <rect x="${outerX}" y="${outerY}" width="${outerW}" height="${outerH}" rx="18" class="bg border" stroke-width="2" />

  <rect x="40" y="33" width="8" height="8" class="mint" />
  <rect x="50" y="33" width="8" height="8" class="coral" />
  <rect x="40" y="43" width="8" height="8" class="cream" />
  <rect x="50" y="43" width="8" height="8" class="mint" />
  <text x="72" y="45" font-size="19" font-weight="800" class="text">${esc(config.title)}</text>
  <text x="72" y="66" font-size="11" class="muted">按项目方向人工归类 · 不按代码量统计</text>
  <text x="840" y="45" text-anchor="end" font-size="12" class="muted">共 <tspan class="n mint" font-weight="800">${totalProjects}</tspan> 个代表项目</text>
${rows}
  <text x="40" y="340" font-size="11" class="muted">配置见 data/projects.json · 每日自动更新</text>
  <text x="840" y="340" text-anchor="end" font-size="11" class="muted">Cael · @${esc(user)}</text>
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
    const monthly = Array(12).fill(0);
    for (const week of calendar.weeks) {
      for (const day of week.contributionDays) {
        const month = Number(day.date.slice(5, 7)) - 1;
        if (month >= 0 && month < 12) monthly[month] += day.contributionCount;
      }
    }
    return { year, total: calendar.totalContributions, monthly };
  });
}

async function main() {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const years = [currentYear - 2, currentYear - 1, currentYear];
  const contributions = await fetchContributions(profileUser, years);
  const config = JSON.parse(fs.readFileSync(path.join(root, "data", "projects.json"), "utf8"));

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, "contributions.svg"),
    renderContributions({ user: profileUser, years: contributions, updatedAt: now }),
  );
  fs.writeFileSync(path.join(outDir, "domains.svg"), renderDomains(config, profileUser));
  console.log(`Generated charts in ${path.relative(root, outDir)} for @${profileUser}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
