import type { TelegramWebApp, TelegramUser } from "@/types";

declare global {
  interface Window {
    Telegram?: { WebApp: TelegramWebApp };
  }
}

export function getTelegramWebApp(): TelegramWebApp | null {
  if (typeof window === "undefined") return null;
  return window.Telegram?.WebApp ?? null;
}

export function isTelegramMiniApp(): boolean {
  return !!getTelegramWebApp()?.initData;
}

export function getTelegramUser(): TelegramUser | null {
  return getTelegramWebApp()?.initDataUnsafe?.user ?? null;
}

export function initTelegramApp(): void {
  const tg = getTelegramWebApp();
  if (!tg) return;
  tg.ready();
  tg.expand();
}

export function getTelegramTheme(): "dark" | "light" {
  return getTelegramWebApp()?.colorScheme ?? "dark";
}

export function showTelegramMainButton(
  text: string,
  onClick: () => void
): void {
  const tg = getTelegramWebApp();
  if (!tg) return;
  tg.MainButton.setText(text);
  tg.MainButton.onClick(onClick);
  tg.MainButton.show();
}

export function hideTelegramMainButton(): void {
  getTelegramWebApp()?.MainButton.hide();
}

export function showTelegramBackButton(onClick: () => void): void {
  const tg = getTelegramWebApp();
  if (!tg) return;
  tg.BackButton.onClick(onClick);
  tg.BackButton.show();
}

export function hideTelegramBackButton(): void {
  getTelegramWebApp()?.BackButton.hide();
}

export function telegramHaptic(
  type: "light" | "medium" | "heavy" | "success" | "error" | "selection"
): void {
  const tg = getTelegramWebApp();
  if (!tg) return;
  if (type === "success") tg.HapticFeedback.notificationOccurred("success");
  else if (type === "error") tg.HapticFeedback.notificationOccurred("error");
  else if (type === "selection") tg.HapticFeedback.selectionChanged();
  else tg.HapticFeedback.impactOccurred(type);
}

export function shareScoreToTelegram(score: number, moves: number, gridSize: number): void {
  const tg = getTelegramWebApp();
  if (!tg) return;
  const text = `🎮 I just solved a ${gridSize}x${gridSize} puzzle with ${moves} moves and scored ${score} points on Hand Puzzle! Play now 👆`;
  tg.openTelegramLink(`https://t.me/share/url?text=${encodeURIComponent(text)}`);
}
