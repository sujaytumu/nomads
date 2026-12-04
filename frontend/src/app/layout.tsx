import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

import AppShell from "@/components/AppShell";

const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Fraunces({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display", display: "swap" });

const apiOrigin = process.env.NEXT_PUBLIC_API_BASE_URL;

export const viewport: Viewport = { themeColor: "#000000" };

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "NOMAD", statusBarStyle: "black-translucent" },
  title: "NOMAD",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before the page paints, so there is no flash. */}
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('nomad_theme')==='light'){document.documentElement.setAttribute('data-theme','light')}}catch(e){}" }} />
        {/* Start the connection to the API while the page is still loading */}
        {apiOrigin && <link rel="preconnect" href={apiOrigin} crossOrigin="anonymous" />}
        {apiOrigin && <link rel="dns-prefetch" href={apiOrigin} />}
        {/* Wake the sleeping free backend the moment any page starts loading, before React even boots. */}
        {apiOrigin && <script dangerouslySetInnerHTML={{ __html: `try{fetch(${JSON.stringify(apiOrigin + "/actuator/health")},{mode:"no-cors",cache:"no-store",keepalive:true}).catch(function(){})}catch(e){}` }} />}
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
