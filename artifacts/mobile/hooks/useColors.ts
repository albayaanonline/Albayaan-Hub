import colors from "@/constants/colors";
import { useSettings } from "@/context/SettingsContext";

export function useColors() {
  const { theme } = useSettings();
  const palette = theme === "light"
    ? (colors as Record<string, typeof colors.light>).light
    : (colors as Record<string, typeof colors.light>).dark;
  return { ...palette, radius: colors.radius };
}
