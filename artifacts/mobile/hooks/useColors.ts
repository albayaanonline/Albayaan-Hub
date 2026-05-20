import colors from "@/constants/colors";
import { useSettings } from "@/context/SettingsContext";

export type ColorPalette = typeof colors.light & { radius: number };

export function useColors(): ColorPalette {
  const { theme } = useSettings();
  const palette = theme === "light" ? colors.light : colors.dark;
  return { ...palette, radius: colors.radius };
}
