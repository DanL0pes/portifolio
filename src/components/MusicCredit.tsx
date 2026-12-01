import { soundtrack } from "@/data/projects";

/** Atribuição obrigatória da trilha (licença Bensound), exibida no rodapé de todas as páginas. */
export default function MusicCredit() {
  const { title, artist, credit } = soundtrack;
  return (
    <span className="music-credit">
      Música: “{title}”, {artist} ·{" "}
      <a href={credit.url} target="_blank" rel="noreferrer">{credit.source}</a> · Licença {credit.license}
    </span>
  );
}
