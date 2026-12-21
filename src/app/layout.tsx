import type { Metadata, Viewport } from "next";
import { Allura, Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PanierProvider } from "@/components/panier/PanierContext";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

const allura = Allura({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: {
    default: "SISTERCOOK · Pâtisserie personnalisée & traiteur",
    template: "%s · SISTERCOOK",
  },
  description:
    "Gâteaux personnalisés, cake design, bento cakes, number cakes et traiteur salé faits maison. Composez votre commande en ligne.",
};

export const viewport: Viewport = {
  themeColor: "#fdfbf8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${cormorant.variable} ${jost.variable} ${allura.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans text-[16px] font-light leading-relaxed sm:text-[17px]">
        <PanierProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </PanierProvider>
      </body>
    </html>
  );
}
