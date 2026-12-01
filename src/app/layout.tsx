import type { Metadata } from "next";
import { Doto, Instrument_Serif, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import SoundStage from "@/components/SoundStage";

const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });
// Dot-matrix dos "displays" do aparelho: números, leituras e ênfases
// Fonte variável com o eixo ROND: pontos redondos, como LEDs
const dot = Doto({ subsets: ["latin"], weight: "variable", axes: ["ROND"], variable: "--font-dot" });
// Serifa só dentro de algumas capas de álbum (arte), não na interface
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif" });

const INTRO_SCRIPT = `try{var d=document.documentElement,p=location.pathname==="/",r=matchMedia("(prefers-reduced-motion: reduce)").matches,s=sessionStorage.getItem("dl-intro-seen");d.dataset.intro=p&&!r&&!s?"play":"skip";setTimeout(function(){if(d.dataset.intro==="play")d.dataset.intro="done"},4000)}catch(e){document.documentElement.dataset.intro="skip"}`;

export const metadata: Metadata = {
  title: "Daniel Lopes — Full stack & Dados",
  description:
    "Daniel Lopes, desenvolvedor full stack em São Paulo. Estagiário na CI&T. Java Spring, Node.js e Python, do banco de dados à tela.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${sans.variable} ${mono.variable} ${serif.variable} ${dot.variable}`} suppressHydrationWarning>
      <head>
        {/* Decide antes da primeira pintura se a tela de entrada toca (só na home, 1x por sessão) */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body>
        {/* Fundo de osciloscópio e player: no layout para a música seguir entre as páginas */}
        <SoundStage />
        {children}
      </body>
    </html>
  );
}
