import "./globals.css";

export const metadata = {
  title: "🐺 Loup-Garou — Maître du jeu",
  description: "Application maître du jeu pour le Loup-Garou de Thiercelieux (12 joueurs).",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#1a1426",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
