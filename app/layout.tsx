import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SnackbyMorayo | La différence se trouve dans le goût",
  description: "Jus naturels et savoureux, Made in Bénin. Commandes au détail, en gros et pour vos événements à Porto-Novo et Cotonou.",
  applicationName: "SnackbyMorayo"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
