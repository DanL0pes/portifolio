import Link from "next/link";
import type { Project } from "@/data/projects";
import AlbumCover from "./AlbumCover";
import { accentVars } from "@/lib/color";

/**
 * Projeto como um álbum: capa (sleeve) com o disco atrás, que desliza para fora no hover.
 * O número de destaque vira um selo redondo, como os adesivos de loja de discos.
 */
export default function ProjectCard({ project: p, index }: { project: Project; index: number }) {
  const internal = p.caseStudy ? `/projetos/${p.slug}` : undefined;
  const external = p.links[0]?.href;
  const catalog = `DL-${String(index + 1).padStart(2, "0")}`;

  const content = (
    <>
      <div className="album">
        <div className="album-disc" aria-hidden>
          <i className="album-disc-label" />
        </div>
        <div className="album-sleeve">
          <AlbumCover slug={p.slug} title={p.title} client={p.client} />
          <span className="album-sticker" aria-hidden>
            <strong>{p.stat.value}</strong>
            <span>{p.stat.label}</span>
          </span>
        </div>
      </div>
      <div className="album-info">
        <div className="album-meta mono">
          <span>{catalog} · Lado {index < 2 ? "A" : "B"}</span>
          <span>{p.year}</span>
        </div>
        <h3>{p.title}</h3>
        <p className="album-artist">{p.client}</p>
        <p className="album-tagline">{p.tagline}</p>
        <p className="album-tracks mono">{p.stack.join(" / ")}</p>
        <span className="album-cta">
          {internal ? "Ler estudo de caso" : external ? "Ver no GitHub" : "Em breve"}
          {(internal || external) && <i aria-hidden>→</i>}
        </span>
      </div>
    </>
  );

  const style = accentVars(p.accent);

  if (internal) {
    return <Link href={internal} className="card" style={style}>{content}</Link>;
  }
  if (external) {
    return <a href={external} className="card" style={style} target="_blank" rel="noreferrer">{content}</a>;
  }
  return <div className="card is-static" style={style}>{content}</div>;
}
