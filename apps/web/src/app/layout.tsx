import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SoundUnlock } from "@/components/sound-unlock";
import { Toaster } from "@/components/ui/sonner";
import { I18nProvider } from "@/lib/i18n";
import { en } from "@/lib/i18n/en";
import { id } from "@/lib/i18n/id";
import { requestLocale } from "@/lib/i18n/server";
import { SceneProvider } from "@/lib/scene";
import { DARK_CLASS } from "@/lib/scene/config";
import { requestScene } from "@/lib/scene/server";
import { cn } from "@/lib/utils";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const t = (await requestLocale()) === "en" ? en : id;
  return {
    title: t.appName,
    description: t.metaDescription,
    openGraph: { title: t.appName, description: t.metaDescription, type: "website" },
  };
}

export const viewport: Viewport = {
  themeColor: "#10264f",
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [locale, scene] = await Promise.all([requestLocale(), requestScene()]);
  return (
    <html
      lang={locale}
      className={cn(jakarta.variable, "h-full antialiased", scene === "night" && DARK_CLASS)}
    >
      <body className="min-h-full">
        <I18nProvider initial={locale}>
          <SceneProvider initial={scene}>
            {children}
            <Toaster position="top-center" />
            <SoundUnlock />
          </SceneProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
