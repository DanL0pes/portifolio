import Link from "next/link";

export default function SiteNav() {
  return (
    <header className="nav">
      <Link href="/" className="logo" aria-label="Daniel Lopes, início">
        <span className="lg-l" aria-hidden>D</span>
        <span className="lg-x" aria-hidden>aniel </span>
        <span className="lg-l" aria-hidden>L</span>
        <span className="lg-x" aria-hidden>opes</span>
        <span className="lg-dot" aria-hidden>.</span>
      </Link>
      <nav>
        <Link href="/#work">Projetos</Link>
        <Link href="/#experience">Experiência</Link>
        <Link href="/#about">Sobre</Link>
        <Link href="/#contact" data-morph-hover="mail">Contato</Link>
      </nav>
    </header>
  );
}
