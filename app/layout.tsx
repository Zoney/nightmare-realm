import "@fontsource/metal-mania/latin-400.css";
import "@fontsource/titan-one/latin-400.css";
import "@fontsource-variable/baloo-2";
import "./globals.css";
import type { Metadata, Viewport } from "next";

const BESKRIVELSE =
  "Det skulle bli skummelt her. Så flyttet det inn valper. Spill Puppy Jump 2 og Puppy Jump gratis, rett i nettleseren.";

export const metadata: Metadata = {
  metadataBase: new URL("https://nightmare-realm.zoney.no"),
  title: "Nightmare Realm: spillehallen som skulle bli skummel",
  description: BESKRIVELSE,
  openGraph: { type: "website", locale: "nb_NO", siteName: "Nightmare Realm", title: "Nightmare Realm", description: BESKRIVELSE, url: "/" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#120821", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nb">
      <body className="font-sans">{children}</body>
    </html>
  );
}
