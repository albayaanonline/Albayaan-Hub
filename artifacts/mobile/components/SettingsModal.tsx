import React from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useSettings, Language, Currency, Theme } from "@/context/SettingsContext";

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

const LANGUAGES: Array<{ code: Language; label: string; native: string; flag: string }> = [
  { code: "en", label: "English", native: "English", flag: "🇬🇧" },
  { code: "so", label: "Somali", native: "Soomaali", flag: "🇸🇴" },
  { code: "ar", label: "Arabic", native: "العربية", flag: "🇸🇦" },
  { code: "es", label: "Spanish", native: "Español", flag: "🇪🇸" },
];

const CURRENCIES: Array<{ code: Currency; label: string; symbol: string }> = [
  { code: "USD", label: "US Dollar", symbol: "$" },
  { code: "SLSH", label: "Somaliland Shilling", symbol: "SLSH" },
];

export function SettingsModal({ visible, onClose }: SettingsModalProps) {
  const colors = useColors();
  const { t, language, currency, theme, setLanguage, setCurrency, setTheme } = useSettings();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose} />
      <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.handleBar} />

        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={onClose} style={styles.backBtn} hitSlop={10}>
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.title, { color: colors.foreground }]}>{t.settings}</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Theme */}
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{t.theme}</Text>
          <View style={[styles.row, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <View style={styles.rowLeft}>
              <View style={[styles.rowIcon, { backgroundColor: colors.primary + "22" }]}>
                <Feather name={theme === "dark" ? "moon" : "sun"} size={18} color={colors.primary} />
              </View>
              <Text style={[styles.rowLabel, { color: colors.foreground }]}>
                {theme === "dark" ? t.darkMode : t.lightMode}
              </Text>
            </View>
            <Switch
              value={theme === "dark"}
              onValueChange={v => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setTheme(v ? "dark" : "light");
              }}
              trackColor={{ false: colors.border, true: colors.primary + "66" }}
              thumbColor={theme === "dark" ? colors.primary : colors.mutedForeground}
            />
          </View>

          {/* Language */}
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{t.language}</Text>
          <View style={styles.langGrid}>
            {LANGUAGES.map(lang => {
              const active = language === lang.code;
              return (
                <Pressable
                  key={lang.code}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setLanguage(lang.code);
                  }}
                  style={[
                    styles.langChip,
                    {
                      backgroundColor: active ? colors.primary + "22" : colors.muted,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={styles.langFlag}>{lang.flag}</Text>
                  <View>
                    <Text style={[styles.langLabel, { color: active ? colors.primary : colors.foreground }]}>
                      {lang.label}
                    </Text>
                    <Text style={[styles.langNative, { color: active ? colors.primary + "aa" : colors.mutedForeground }]}>
                      {lang.native}
                    </Text>
                  </View>
                  {active && <Feather name="check" size={14} color={colors.primary} style={{ marginLeft: "auto" }} />}
                </Pressable>
              );
            })}
          </View>

          {/* Currency */}
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{t.currency}</Text>
          <View style={styles.currGrid}>
            {CURRENCIES.map(cur => {
              const active = currency === cur.code;
              return (
                <Pressable
                  key={cur.code}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setCurrency(cur.code);
                  }}
                  style={[
                    styles.currChip,
                    {
                      backgroundColor: active ? colors.accent + "22" : colors.muted,
                      borderColor: active ? colors.accent : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.currSymbol, { color: active ? colors.accent : colors.mutedForeground }]}>
                    {cur.symbol}
                  </Text>
                  <Text style={[styles.currLabel, { color: active ? colors.accent : colors.foreground }]}>
                    {cur.label}
                  </Text>
                  {active && <Feather name="check" size={14} color={colors.accent} style={{ marginLeft: "auto" }} />}
                </Pressable>
              );
            })}
          </View>

          <View style={{ height: 32 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)" },
  sheet: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderWidth: 1, padding: 20, maxHeight: "85%",
  },
  handleBar: {
    width: 36, height: 4, borderRadius: 99,
    backgroundColor: "rgba(128,128,128,0.3)",
    alignSelf: "center", marginBottom: 16,
  },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 24,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 18, fontFamily: "Inter_700Bold" },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 10, marginTop: 4 },
  row: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 20,
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  rowIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  rowLabel: { fontSize: 15, fontFamily: "Inter_500Medium" },
  langGrid: { gap: 8, marginBottom: 20 },
  langChip: {
    flexDirection: "row", alignItems: "center", gap: 12,
    borderRadius: 12, borderWidth: 1, padding: 14,
  },
  langFlag: { fontSize: 24 },
  langLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  langNative: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  currGrid: { gap: 8 },
  currChip: {
    flexDirection: "row", alignItems: "center", gap: 12,
    borderRadius: 12, borderWidth: 1, padding: 14,
  },
  currSymbol: { fontSize: 18, fontFamily: "Inter_700Bold", minWidth: 36 },
  currLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
