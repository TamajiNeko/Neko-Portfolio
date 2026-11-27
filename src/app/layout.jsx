import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "../../components/AppShell";
import { ChatProvider } from "../../components/ChatContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: "Neko — Portfolio",
  description:
    "Portfolio of Neko (Nichakan Supaphol) — Computer Engineering student & aspiring Full-Stack Developer building web apps and IoT/robotics tools.",
  openGraph: {
    title: "Neko — Portfolio",
    description:
      "Portfolio of Neko (Nichakan Supaphol) — Computer Engineering student & aspiring Full-Stack Developer.",
    type: "website",
    images: ["/coastal_village_night.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Neko — Portfolio",
    description:
      "Portfolio of Neko (Nichakan Supaphol) — Computer Engineering student & aspiring Full-Stack Developer.",
    images: ["/coastal_village_night.webp"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/lazywasabi/thai-web-fonts@7/fonts/LINESeedSansTH/LINESeedSansTH.css"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark"){document.querySelector('meta[name="color-scheme"]').content=s;}}catch(e){}`,
          }}
        />
      </head>
      <body className="h-full overflow-hidden">
        <ChatProvider>
          <AppShell>{children}</AppShell>
        </ChatProvider>
      </body>
    </html>
  );
}
