/**
 * Ligação entre dois módulos: dois cabos de patch e uma fileira de 16 passos de
 * sequenciador que acendem conforme a rolagem passa por ela (CSS scroll-driven,
 * sem JS). Decorativo: o leitor de tela ignora.
 */
export default function Patch({ from, to }: { from?: number; to?: number }) {
  const pad = (n?: number) => (n === undefined ? "··" : String(n).padStart(2, "0"));
  return (
    <div className="patch" aria-hidden>
      <span className="patch-cable" />
      <span className="patch-label">{pad(from)}</span>
      <span className="patch-steps">
        {Array.from({ length: 16 }, (_, s) => (
          <i key={s} style={{ "--s": s } as React.CSSProperties} />
        ))}
      </span>
      <span className="patch-label">{pad(to)}</span>
      <span className="patch-cable" />
    </div>
  );
}
