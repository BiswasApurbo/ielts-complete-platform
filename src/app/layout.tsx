import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Noto_Sans_Bengali, Source_Serif_4 } from "next/font/google";
import { Shell } from "@/components/Shell";
import "./globals.css";

const ui = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-ui" });
const passage = Source_Serif_4({ subsets: ["latin"], variable: "--font-passage" });
const bangla = Noto_Sans_Bengali({ subsets: ["bengali"], variable: "--font-bangla", preload: false });

export const metadata: Metadata = {
  title: { default: "IELTS Complete Platform", template: "%s | IELTS Complete Platform" },
  description:
    "Free practice for IELTS Academic: reading, listening, writing and speaking drills with instant marking, mistake analytics and a study plan. All content is original.",
};

export const viewport: Viewport = { themeColor: "#101816" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${ui.variable} ${passage.variable} ${bangla.variable}`}>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
