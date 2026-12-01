import stats from "@/data/github-stats.json";
import CountUp from "@/components/case/CountUp";
import Reveal from "@/components/Reveal";

/**
 * Módulo de dados com o GitHub real (snapshot de `npm run data:github`):
 * totais num LCD, o ano de contribuições como um sequenciador de bateria com playhead,
 * commits por linguagem em medidores VU e leituras rápidas.
 */
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const VU_SEGMENTS = 24;

const fmt = (iso: string) => iso.split("-").reverse().join("/");

export default function DataModule() {
  const weeks = stats.weeks as [string, number, number][][];
  // Rótulo de mês na coluna onde o mês começa (sem rótulos encavalados)
  const monthOf = (i: number) => Number(weeks[i][0][0].slice(5, 7)) - 1;
  const starts = weeks.map((_, i) => i).filter((i) => i === 0 || monthOf(i) !== monthOf(i - 1));
  const monthCols: { label: string; quarter: boolean }[] = weeks.map(() => ({ label: "", quarter: false }));
  starts.forEach((i, k) => {
    const next = starts[k + 1] ?? weeks.length;
    if (next - i < 3) return;
    const m = monthOf(i);
    monthCols[i] = { label: MONTHS[m], quarter: m % 3 === 0 };
  });
  const maxCommits = Math.max(...stats.languages.map((l) => l.commits));
  const publicCommits = stats.languages.reduce((s, l) => s + l.commits, 0);

  const counters = [
    { value: stats.totals.contributions, label: "contribuições" },
    { value: stats.totals.commits, label: "commits" },
    { value: stats.totals.pullRequests, label: "pull requests" },
    { value: stats.totals.repositories, label: "repositórios" },
  ];

  return (
    <div className="data">
      <div className="lcd data-counters">
        {counters.map((c) => (
          <div key={c.label}>
            <CountUp value={String(c.value)} />
            <span>{c.label}</span>
          </div>
        ))}
      </div>

      <Reveal className="data-panel" threshold={0.25}>
        <div className="data-panel-head mono">
          <span><i className="led" aria-hidden /> Sequenciador · 12 meses</span>
          <span>{fmt(stats.range.from)} → {fmt(stats.range.to)}</span>
        </div>
        <div className="lcd seq-screen">
          <div className="seq" role="img" aria-label={`Contribuições por dia nos últimos 12 meses: ${stats.totals.contributions} no total.`}>
            <div className="seq-months" aria-hidden>
              {monthCols.map((m, i) => <span key={i} className={m.quarter ? "q" : undefined}>{m.label}</span>)}
            </div>
            <div className="seq-grid" aria-hidden>
              {weeks.map((w, i) => (
                <div key={i} className="seq-col">
                  {w.map(([date, n, lvl]) => (
                    <i key={date} data-l={lvl} title={`${fmt(date)}: ${n} contribuições`} />
                  ))}
                </div>
              ))}
              <span className="seq-playhead" style={{ "--steps": weeks.length } as React.CSSProperties} />
            </div>
          </div>
        </div>
        <div className="seq-legend mono" aria-hidden>
          <span>menos</span>
          {[0, 1, 2, 3, 4].map((l) => <i key={l} data-l={l} />)}
          <span>mais</span>
        </div>
      </Reveal>

      <div className="data-row">
        <Reveal className="data-panel" threshold={0.3}>
          <div className="data-panel-head mono">
            <span><i className="led" aria-hidden /> Commits por linguagem</span>
            <span>{publicCommits} públicos</span>
          </div>
          <div className="lcd vu-screen">
            {stats.languages.map((l, row) => {
              const lit = Math.max(1, Math.round((l.commits / maxCommits) * VU_SEGMENTS));
              return (
                <div key={l.name} className="vu" style={{ "--row": row } as React.CSSProperties}>
                  <span className="vu-name">{l.name}</span>
                  <span className="vu-bar" aria-hidden>
                    {Array.from({ length: VU_SEGMENTS }).map((_, s) => (
                      <i
                        key={s}
                        className={s < lit ? (s >= VU_SEGMENTS - 4 ? "on hot" : "on") : undefined}
                        style={{ "--s": s } as React.CSSProperties}
                      />
                    ))}
                  </span>
                  <strong className="vu-value">{l.commits}</strong>
                </div>
              );
            })}
          </div>
          <p className="data-note">
            Commits em repositórios públicos. Outras {stats.totals.privateContributions} contribuições foram em
            repositórios privados, como o Athus App.
          </p>
        </Reveal>

        <div className="data-readouts">
          <div className="lcd readout">
            <span>Maior sequência</span>
            <strong>{stats.longestStreak} dias</strong>
          </div>
          <div className="lcd readout">
            <span>Dia mais ativo</span>
            <strong>{stats.busiestWeekday}</strong>
          </div>
          <div className="lcd readout">
            <span>Em privado</span>
            <strong>{Math.round((stats.totals.privateContributions / stats.totals.contributions) * 100)}%</strong>
          </div>
          <p className="data-note">
            Dados reais do GitHub de @{stats.login}, atualizados em {fmt(stats.generatedAt)}.
          </p>
        </div>
      </div>
    </div>
  );
}
