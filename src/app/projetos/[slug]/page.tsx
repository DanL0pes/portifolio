import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/data/projects";
import SiteNav from "@/components/SiteNav";
import Reveal from "@/components/Reveal";
import CountUp from "@/components/case/CountUp";
import ScreenShowcase from "@/components/case/ScreenShowcase";
import TraceWaterfall from "@/components/case/TraceWaterfall";
import ApiConsole from "@/components/case/ApiConsole";
import CaseFilm from "@/components/case/CaseFilm";
import AlbumCover from "@/components/AlbumCover";
import MusicCredit from "@/components/MusicCredit";
import Patch from "@/components/Patch";
import { accentVars } from "@/lib/color";

/** "Decisões técnicas" → "decisoes-tecnicas" (âncora das faixas). */
const anchor = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

type Params = { params: Promise<{ slug: string }> };

const withCase = projects.filter((p) => p.caseStudy);

export const dynamicParams = false;

export function generateStaticParams() {
  return withCase.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = withCase.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: `${p.title} — Estudo de caso · Daniel Lopes`, description: p.tagline };
}

export default async function CaseStudyPage({ params }: Params) {
  const { slug } = await params;
  const index = withCase.findIndex((x) => x.slug === slug);
  const p = withCase[index];
  if (!p?.caseStudy) notFound();
  const c = p.caseStudy;
  const next = withCase.length > 1 ? withCase[(index + 1) % withCase.length] : undefined;
  const cover = c.screens.find((s) => s.src);
  const n = (i: number) => String(i).padStart(2, "0");
  const catalogIndex = projects.findIndex((x) => x.slug === p.slug);
  const catalog = `DL-${n(catalogIndex + 1)} · Lado ${catalogIndex < 2 ? "A" : "B"}`;
  // Faixas do "álbum": a mesma ordem das seções abaixo
  const tracks = [
    "Problema",
    "Meu papel",
    ...(c.screens.some((s) => s.src) ? ["Telas"] : []),
    ...(c.apiDemo ? ["Console"] : []),
    "Arquitetura",
    ...(c.trace ? ["Observabilidade em ação"] : []),
    "Decisões técnicas",
    "Stack",
    ...(c.sdg ? ["Impacto"] : []),
    "Aprendizados",
  ];
  let section = 0;
  const label = (title: string) => (
    <div className="case-label" id={anchor(title)}>
      <span className="mono"><i className="led" aria-hidden />Faixa {n(++section)}</span>
      <h2>{title}</h2>
    </div>
  );

  // Ligação entre módulos: da faixa anterior para `title` (sem título = módulo sem faixa)
  const patch = (title?: string) => {
    const to = title ? tracks.indexOf(title) + 1 : undefined;
    return <Patch from={to ? to - 1 : undefined} to={to} />;
  };

  return (
    <div style={accentVars(p.accent)}>
      <SiteNav />

      <main className="case">
        <section className="case-hero lp">
          <Link href="/#work" className="mono back">← Projetos</Link>
          <div className="lp-grid">
            <div className="lp-art intro" style={{ "--d": 0 } as React.CSSProperties}>
              <div className="lp-disc" aria-hidden><i className="album-disc-label" /></div>
              <div className="lp-sleeve">
                <AlbumCover slug={p.slug} title={p.title} client={p.client} />
              </div>
            </div>

            <div className="lp-info">
              <p className="mono eyebrow intro" style={{ "--d": 1 } as React.CSSProperties}>
                {catalog} · Estudo de caso
              </p>
              <h1
                className="intro"
                // A maior palavra do título define o tamanho: nomes longos sem espaço não vazam da coluna
                style={{ "--d": 2, "--longest": Math.max(...p.title.split(" ").map((w) => w.length)) } as React.CSSProperties}
              >
                {p.title}<span className="accent-dot">.</span>
              </h1>
              <p className="lp-artist intro" style={{ "--d": 3 } as React.CSSProperties}>{p.client}, {p.year}</p>
              <p className="lead intro" style={{ "--d": 4 } as React.CSSProperties}>{p.tagline}</p>

              <dl className="case-facts intro" style={{ "--d": 5 } as React.CSSProperties}>
                <div><dt className="mono">Papel</dt><dd>{c.role}</dd></div>
                <div><dt className="mono">Time</dt><dd>{c.team}</dd></div>
              </dl>

              {c.sdg && (
                <a href="#impacto" className="sdg-chip intro" style={{ "--d": 5, "--sdg": c.sdg.color } as React.CSSProperties}>
                  <span className="sdg-chip-num">{c.sdg.goal}</span>
                  <span>
                    <b>ODS {c.sdg.target}</b> · {c.sdg.name}
                  </span>
                </a>
              )}

              <nav className="tracklist intro" style={{ "--d": 6 } as React.CSSProperties} aria-label="Faixas deste estudo de caso">
                <p className="mono">Faixas</p>
                <ol>
                  {tracks.map((t, i) => (
                    <li key={t}>
                      <a href={`#${anchor(t)}`}>
                        <span className="mono">{n(i + 1)}</span>
                        {t}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </div>
        </section>

        {c.film ? (
          <div className="device-wrap">
            <p className="mono device-caption" aria-hidden>Filme · {p.title} em {Math.round(c.film.scenes.reduce((s, x) => s + x.seconds, 0))} segundos · {c.film.source ?? "dados fictícios"}</p>
            <div className="device">
              <div className="screen-bar"><i /><i /><i /></div>
              <CaseFilm film={c.film} project={p.title} />
            </div>
          </div>
        ) : cover?.src && (
          <div className="device-wrap" aria-hidden>
            <p className="mono device-caption">Encarte · {cover.title}</p>
            <div className="device">
              <div className="screen-bar"><i /><i /><i /></div>
              <Image
                src={cover.src}
                alt=""
                width={2880}
                height={1800}
                sizes="(max-width: 1240px) 100vw, 1144px"
                priority
              />
            </div>
          </div>
        )}

        <section className="case-results" aria-label="Em números">
          {c.results.map((r) => (
            <div key={r.label}>
              <CountUp value={r.value} />
              <span className="mono">{r.label}</span>
            </div>
          ))}
        </section>

        <Reveal as="section" className="section case-split">
          {label("Problema")}
          <div className="case-text">
            <p className="case-summary">{c.summary}</p>
            {c.problem.map((t) => <p key={t}>{t}</p>)}
          </div>
        </Reveal>

        {patch("Meu papel")}
        <Reveal as="section" className="section case-split">
          {label("Meu papel")}
          <ul className="case-list stagger">
            {c.responsibilities.map((r, i) => (
              <li key={r} style={{ "--i": i } as React.CSSProperties}><span className="mono">{n(i + 1)}</span>{r}</li>
            ))}
          </ul>
        </Reveal>

        {c.screens.some((s) => s.src) && (
          <>
          {patch("Telas")}
          <Reveal as="section" className="section">
            {label("Telas")}
            <ScreenShowcase screens={c.screens} project={p.title} />
          </Reveal>
          </>
        )}

        {c.mobileScreens?.length ? (
          <>
          {patch()}
          <Reveal as="section" className="section phones-section">
            <div className="phones-head">
              <span className="mono">no celular</span>
              <p>Pensado primeiro para o membro, que acessa pelo telefone.</p>
            </div>
            <div className="phones stagger">
              {c.mobileScreens.map((m, i) => (
                <figure key={m.src} className="phone" style={{ "--i": i } as React.CSSProperties}>
                  <div className="phone-body">
                    <Image src={m.src} alt={`${p.title} no celular: ${m.title}`} width={780} height={1688} sizes="(max-width: 800px) 70vw, 300px" />
                  </div>
                  <figcaption className="mono">{m.title}</figcaption>
                </figure>
              ))}
            </div>
          </Reveal>
          </>
        ) : null}

        {c.apiDemo && (
          <>
          {patch("Console")}
          <section className="section">
            {label("Console")}
            <ApiConsole demo={c.apiDemo} />
          </section>
          </>
        )}

        {patch("Arquitetura")}
        <section className="section">
          {label("Arquitetura")}
          <Reveal as="figure" className="arch" threshold={0.15}>
            <div className="arch-tiers">
              {c.architecture.tiers.map((t, ti) => (
                <div key={t.label} className="arch-tier" style={{ "--t": ti } as React.CSSProperties}>
                  {t.flow && (
                    <div className="arch-flow mono">
                      <i aria-hidden><b /></i>{t.flow}
                    </div>
                  )}
                  <div className="arch-row">
                    <span className="mono arch-tier-label">{t.label}</span>
                    <ul className="arch-nodes">
                      {t.nodes.map((node) => (
                        <li key={node.name}>
                          <strong>{node.name}</strong>
                          {node.detail && <span className="mono">{node.detail}</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
            <div className="arch-delivery">
              <span className="mono arch-tier-label">Entrega</span>
              <ol>
                {c.architecture.delivery.map((d, i) => (
                  <li key={d.name} style={{ "--i": i } as React.CSSProperties}>
                    <span className="mono">{n(i + 1)}</span>
                    <strong>{d.name}</strong>
                    <span className="mono">{d.detail}</span>
                  </li>
                ))}
              </ol>
            </div>
            <figcaption>{c.architecture.caption}</figcaption>
          </Reveal>
        </section>

        {c.trace && (
          <>
          {patch("Observabilidade em ação")}
          <section className="section">
            {label("Observabilidade em ação")}
            <div className="case-split">
              <div>
                <p className="case-aside">
                  Cada requisição vira uma trace no Tempo. O mesmo <code className="mono">trace_id</code> aparece
                  no log do Loki, então dá para ir do erro direto à etapa que demorou.
                </p>
                <p className="case-aside mono">Exemplo ilustrativo.</p>
              </div>
              <TraceWaterfall trace={c.trace} />
            </div>
          </section>
          </>
        )}

        {patch("Decisões técnicas")}
        <Reveal as="section" className="section">
          {label("Decisões técnicas")}
          <div className="case-decisions stagger">
            {c.decisions.map((d, i) => (
              <article key={d.title} style={{ "--i": i } as React.CSSProperties}>
                <h3>{d.title}</h3>
                <p>{d.text}</p>
              </article>
            ))}
          </div>
        </Reveal>

        {patch("Stack")}
        <Reveal as="section" className="section">
          {label("Stack")}
          <div className="case-stack stagger">
            {c.stackGroups.map((g, i) => (
              <div key={g.label} style={{ "--i": i } as React.CSSProperties}>
                <h3 className="mono">{g.label}</h3>
                <ul className="tags mono">
                  {g.items.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>

        {c.sdg && (
          <>
          {patch("Impacto")}
          <Reveal as="section" className="section case-split">
            {label("Impacto")}
            <div className="sdg" style={{ "--sdg": c.sdg.color } as React.CSSProperties}>
              <div className="sdg-tile" aria-hidden>
                <span className="sdg-tile-num">{c.sdg.goal}</span>
                <span className="sdg-tile-name">{c.sdg.name}</span>
              </div>
              <div className="sdg-body">
                <p className="sdg-target mono">ODS {c.sdg.target} · Agenda 2030 da ONU</p>
                <blockquote>{c.sdg.targetText}</blockquote>
                <p className="sdg-how mono">Como o projeto contribui</p>
                <ul className="case-learnings stagger">
                  {c.sdg.contribution.map((t, i) => (
                    <li key={t} style={{ "--i": i } as React.CSSProperties}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
          </>
        )}

        {patch("Aprendizados")}
        <Reveal as="section" className="section case-split">
          {label("Aprendizados")}
          <ul className="case-learnings stagger">
            {c.learnings.map((l, i) => <li key={l} style={{ "--i": i } as React.CSSProperties}>{l}</li>)}
          </ul>
        </Reveal>

        {patch()}
        <section className="section case-links">
          <h2>Ver o projeto</h2>
          <div>
            {p.links.map((l) => (
              <a key={l.href} className="cta" href={l.href} target="_blank" rel="noreferrer">
                {l.label} →
              </a>
            ))}
          </div>
        </section>

        {next && (
          <>
          {patch()}
          <section className="section case-next">
            <Link href={`/projetos/${next.slug}`} className="case-next-link">
              <span className="case-next-cover" style={accentVars(next.accent)}>
                <AlbumCover slug={next.slug} title={next.title} client={next.client} />
              </span>
              <span>
                <span className="mono">Próximo álbum</span>
                <strong>{next.title} →</strong>
              </span>
            </Link>
          </section>
          </>
        )}
      </main>

      <footer className="footer mono">
        <span>© {new Date().getFullYear()} Daniel Lopes</span>
        <MusicCredit />
      </footer>
    </div>
  );
}
