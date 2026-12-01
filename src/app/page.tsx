import Link from "next/link";
import { capabilities, experience, otherProjects, profile, projects } from "@/data/projects";
import ProjectCard from "@/components/ProjectCard";
import SiteNav from "@/components/SiteNav";
import Reveal from "@/components/Reveal";
import Intro from "@/components/Intro";
import Vinyl from "@/components/Vinyl";
import HeroPortrait from "@/components/HeroPortrait";
import DataModule from "@/components/DataModule";
import MusicCredit from "@/components/MusicCredit";
import Patch from "@/components/Patch";
import ContactComputer from "@/components/ContactComputer";

const d = (n: number) => ({ "--d": n }) as React.CSSProperties;
const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

/** Cabeçalho de seção numerado; `em` recebe a serifa itálica. */
function SectionHead({ n, title, em, aside }: { n: number; title: string; em?: string; aside?: React.ReactNode }) {
  return (
    <div className="section-head">
      {/* "Mod 0N" fica fora do h2: é rótulo do aparelho, não parte do título lido pelo leitor de tela */}
      <div>
        <span className="sec-num mono" aria-hidden><i className="led" />Mod {String(n).padStart(2, "0")}</span>
        <h2>{title} {em && <em>{em}</em>}</h2>
      </div>
      {aside}
    </div>
  );
}

const isExternal = (href: string) => href.startsWith("http");

export default function Home() {
  const contactLinks = [
    profile.linkedin && { label: "LinkedIn", href: profile.linkedin },
    { label: "GitHub", href: profile.github },
    profile.resume && { label: "Currículo (PDF)", href: profile.resume },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <>
      <Intro />
      <SiteNav />

      <main>
        <section className="hero" data-morph="speaker">
          <div className="hero-copy">
            <p className="eyebrow mono intro" style={d(0)}>Full stack &amp; dados · São Paulo</p>
            <h1 aria-label="Daniel Lopes.">
              <span className="line" aria-hidden><span style={d(1)}>Daniel</span></span>
              <span className="line" aria-hidden><span style={d(2)}>Lopes<span className="dot">.</span></span></span>
            </h1>
            <p className="lead intro" style={d(4)}>
              Desenvolvedor full stack que transforma <em>dados</em> em produto.
            </p>
            <dl className="hero-now mono intro" style={d(5)}>
              <div><dt>Agora</dt><dd>Estágio em desenvolvimento · <strong>CI&amp;T</strong></dd></div>
              <div><dt>Estudo</dt><dd>Ciência da Computação · SPTECH</dd></div>
              <div><dt>Stack</dt><dd>Java Spring · Node.js · MySQL · Python</dd></div>
            </dl>
            <div className="hero-cta intro" style={d(6)}>
              <a href="#work" className="btn btn-primary">Ver projetos</a>
              <a href="#contact" className="btn btn-ghost" data-morph-hover="mail">Falar comigo</a>
            </div>
          </div>
          <HeroPortrait />
        </section>

        <section id="work" className="section" data-morph="vinyl">
          <Reveal>
            <SectionHead
              n={1}
              title="Projetos"
              em="selecionados"
              aside={<span className="mono section-count">{projects.length} projetos · 2025–2026</span>}
            />
          </Reveal>
          <div className="grid">
            {projects.map((p, idx) => (
              <Reveal key={p.slug} className="card-reveal" threshold={0.15}>
                <ProjectCard project={p} index={idx} />
              </Reveal>
            ))}
          </div>

          {otherProjects.length > 0 && (
            <Reveal className="others-wrap">
              <p className="mono label">Também construí</p>
              <ul className="others">
                {otherProjects.map((o) => (
                  <li key={o.name}>
                    <a href={o.href} target="_blank" rel="noreferrer">
                      <span className="mono others-year">{o.year}</span>
                      <strong>{o.name}</strong>
                      <span className="others-text">{o.text}</span>
                      <span className="mono others-stack">{o.stack.join(" · ")}</span>
                      <span className="others-arrow" aria-hidden>↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </section>

        <Patch from={1} to={2} />

        <section id="data" className="section" data-morph="bars">
          <SectionHead
            n={2}
            title="Meu ano em"
            em="dados"
            aside={<span className="mono section-count">github.com/DanL0pes · últimos 12 meses</span>}
          />
          <DataModule />
        </section>

        <Patch from={2} to={3} />

        <Reveal as="section" id="experience" className="section" morph="cassette">
          <SectionHead n={3} title="Experiência" />
          <ol className="xp stagger">
            {experience.map((x, n) => {
              const body = (
                <>
                  <div className="xp-when mono">
                    {x.current && <i className="xp-live" aria-hidden />}
                    {x.period}
                  </div>
                  <div className="xp-main">
                    <h3>{x.org}</h3>
                    <p className="xp-role">{x.role}</p>
                    <p className="xp-text">{x.text}</p>
                  </div>
                  <ul className="tags mono xp-stack">
                    {x.stack.map((s) => <li key={s}>{s}</li>)}
                  </ul>
                  {x.href && <span className="xp-link mono" aria-hidden>Ler estudo de caso →</span>}
                </>
              );
              return (
                <li key={x.org + x.role} style={i(n)} className={x.current ? "is-current" : undefined}>
                  {x.href ? <Link href={x.href}>{body}</Link> : <div>{body}</div>}
                </li>
              );
            })}
          </ol>
        </Reveal>

        <Patch from={3} to={4} />

        <Reveal as="section" className="section">
          <SectionHead n={4} title="O que eu" em="entrego" />
          <div className="capabilities stagger">
            {capabilities.map((c, n) => {
              const proof = isExternal(c.proof.href) ? (
                <a href={c.proof.href} target="_blank" rel="noreferrer">{c.proof.label} ↗</a>
              ) : (
                <Link href={c.proof.href}>{c.proof.label} →</Link>
              );
              return (
                <article key={c.title} className="capability" style={i(n)}>
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                  <p className="capability-proof mono">Na prática: {proof}</p>
                </article>
              );
            })}
          </div>
        </Reveal>

        <Patch from={4} to={5} />

        <Reveal as="section" id="about" className="section about" morph="headphones">
          <Vinyl
            year="2026"
            tracks={projects.map((p) => ({ title: p.title, detail: p.stack.slice(0, 2).join(" · ") }))}
          />
          <div className="about-text">
            <SectionHead n={5} title="Sobre" em="mim" />
            <p>
              Sou estagiário de desenvolvimento na CI&amp;T e estudo Ciência da Computação na SPTECH.
              No dia a dia passo por Java Spring, Node.js, MySQL e Power BI, e agora começo no Swift.
              Gosto de levar um projeto do banco de dados até a tela, e de medir o que acontece depois.
            </p>
          </div>
        </Reveal>

        <Patch from={5} to={6} />

        <Reveal as="section" id="contact" className="section contact" morph="computer">
          <div className="contact-main">
            <SectionHead n={6} title="Entre em" em="contato :)" />
            <p className="contact-lead">
              Vaga, projeto ou só uma conversa sobre sistemas: me manda uma mensagem.
            </p>
            {profile.email ? (
              <a className="cta" href={`mailto:${profile.email}`} data-morph-hover="mail-open">
                {profile.email} <span aria-hidden>→</span>
              </a>
            ) : (
              <a className="cta" href={profile.github} target="_blank" rel="noreferrer">
                github.com/DanL0pes <span aria-hidden>→</span>
              </a>
            )}
            <ul className="contact-links mono">
              {contactLinks
                .filter((l) => profile.email || l.href !== profile.github)
                .map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>
                  </li>
                ))}
            </ul>
          </div>
          <ContactComputer email={profile.email} linkedin={profile.linkedin} github={profile.github} />
        </Reveal>
      </main>

      <footer className="footer mono">
        <span>© {new Date().getFullYear()} Daniel Lopes</span>
        <span>Feito em Next.js · São Paulo</span>
        <MusicCredit />
        <a href="#top">Voltar ao topo ↑</a>
      </footer>
    </>
  );
}
