"use client";

import { ThemeProvider } from "next-themes";
import { useEffect } from "react";
import { useSettingsStore } from "@/store/settingsStore";
import { setLanguage, detectLanguage } from "@/i18n";
import { initTelegramApp, isTelegramMiniApp, getTelegramTheme, getTelegramUser } from "@/lib/telegram/sdk";
import { useLeaderboardStore } from "@/store/leaderboardStore";

function AppInitializer({ children }: { children: React.ReactNode }) {
  const { settings, setLanguage: saveLang } = useSettingsStore();
  const { setTelegramId, setUsername } = useLeaderboardStore();

  useEffect(() => {
    // Detect and set language
    const lang = settings.language === "en" ? detectLanguage() : settings.language;
    setLanguage(lang);
    saveLang(lang);

    // Telegram init
    if (isTelegramMiniApp()) {
      initTelegramApp();
      const user = getTelegramUser();
      if (user) {
        setTelegramId(user.id);
        setUsername(user.first_name + (user.last_name ? ` ${user.last_name}` : ""));
      }
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <AppInitializer>{children}</AppInitializer>
    </ThemeProvider>
  );
}
