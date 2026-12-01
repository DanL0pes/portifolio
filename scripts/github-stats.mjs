#!/usr/bin/env node
/**
 * Gera src/data/github-stats.json com dados reais do GitHub (últimos 12 meses).
 * O site lê o snapshot no build, então continua estático e rápido.
 *
 * Uso: npm run data:github
 * Token: GITHUB_TOKEN no ambiente ou, se não houver, o login do GitHub CLI (`gh auth token`).
 */
import { execSync } from "node:child_process";
import fs from "node:fs";

const OUT = new URL("../src/data/github-stats.json", import.meta.url);

const token = process.env.GITHUB_TOKEN || execSync("gh auth token", { encoding: "utf8" }).trim();

const query = `query {
  viewer {
    login
    repositories(ownerAffiliations: [OWNER, ORGANIZATION_MEMBER, COLLABORATOR], isFork: false) { totalCount }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      restrictedContributionsCount
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
      commitContributionsByRepository(maxRepositories: 25) {
        repository { primaryLanguage { name } }
        contributions { totalCount }
      }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query }),
});
const json = await res.json();
if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors ?? json));

const v = json.data.viewer;
const cc = v.contributionsCollection;
const weeks = cc.contributionCalendar.weeks.map((w) => w.contributionDays.map((d) => [d.date, d.contributionCount]));
const days = weeks.flat();

// Nível 0–4 por quartis dos dias com atividade (como o gráfico do GitHub)
const active = days.map(([, n]) => n).filter((n) => n > 0).sort((a, b) => a - b);
const q = (p) => active[Math.min(active.length - 1, Math.floor(p * active.length))] ?? 1;
const cuts = [q(0.25), q(0.5), q(0.75)];
const level = (n) => (n === 0 ? 0 : n <= cuts[0] ? 1 : n <= cuts[1] ? 2 : n <= cuts[2] ? 3 : 4);

// Maior sequência de dias seguidos com contribuição
let streak = 0;
let best = 0;
for (const [, n] of days) {
  streak = n > 0 ? streak + 1 : 0;
  best = Math.max(best, streak);
}

// Dia da semana com mais contribuições (0 = domingo)
const byWeekday = Array(7).fill(0);
for (const [date, n] of days) byWeekday[new Date(`${date}T12:00:00Z`).getUTCDay()] += n;
const WEEKDAYS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

// Commits públicos por linguagem principal do repositório
const LABEL = { Jinja: "Infra e config", HCL: "Infra e config", Shell: "Infra e config", HTML: "HTML e CSS", CSS: "HTML e CSS" };
const byLang = {};
for (const r of cc.commitContributionsByRepository) {
  const lang = r.repository.primaryLanguage?.name ?? "Outros";
  const key = LABEL[lang] ?? lang;
  byLang[key] = (byLang[key] ?? 0) + r.contributions.totalCount;
}
const languages = Object.entries(byLang)
  .map(([name, commits]) => ({ name, commits }))
  .sort((a, b) => b.commits - a.commits);

const stats = {
  login: v.login,
  generatedAt: new Date().toISOString().slice(0, 10),
  range: { from: days[0][0], to: days.at(-1)[0] },
  totals: {
    contributions: cc.contributionCalendar.totalContributions,
    commits: cc.totalCommitContributions,
    pullRequests: cc.totalPullRequestContributions,
    privateContributions: cc.restrictedContributionsCount,
    repositories: v.repositories.totalCount,
  },
  longestStreak: best,
  busiestWeekday: WEEKDAYS[byWeekday.indexOf(Math.max(...byWeekday))],
  languages,
  // [semana][dia] = [data, quantidade, nível 0–4]
  weeks: weeks.map((w) => w.map(([d, n]) => [d, n, level(n)])),
};

fs.writeFileSync(OUT, JSON.stringify(stats));
console.log(`ok: ${stats.totals.contributions} contribuições, ${weeks.length} semanas → ${OUT.pathname}`);
