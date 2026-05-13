import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useSettings } from "@/context/SettingsContext";
import { useApp, Student } from "@/context/AppContext";
import { Badge } from "@/components/Badge";

const STATUS_COLOR: Record<Student["status"], string> = {
  active: "#22C55E",
  pending: "#F59E0B",
  stopped: "#EF4444",
};

const SUBJECT_COLOR: Record<string, string> = {
  English: "#3B82F6",
  Arabic: "#F59E0B",
  "Qur'an": "#22C55E",
  Coding: "#8B5CF6",
  Grammar: "#EC4899",
};

interface StudentCardProps {
  student: Student;
  onPress: () => void;
  onDelete: () => void;
}

export function StudentCard({ student: s, onPress, onDelete }: StudentCardProps) {
  const colors = useColors();
  const { t } = useSettings();
  const { getStudentAttendance } = useApp();

  const statusColor = STATUS_COLOR[s.status];
  const subjectColor = SUBJECT_COLOR[s.subject] ?? colors.primary;
  const statusLabel = s.status === "active" ? t.active : s.status === "pending" ? t.pending : t.stopped;
  const payColor = s.paymentStatus === "paid" ? "#22C55E" : "#EF4444";
  const payLabel = s.paymentStatus === "paid" ? t.paid : t.unpaid;

  const att = getStudentAttendance(s.id);
  const attColor = att.total === 0 ? colors.mutedForeground : att.percent >= 75 ? "#22C55E" : att.percent >= 50 ? "#F59E0B" : "#EF4444";

  return (
    <Pressable
      onPress={() => { Haptics.selectionAsync(); onPress(); }}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      {/* Status strip */}
      <View style={[styles.strip, { backgroundColor: statusColor }]} />

      <View style={styles.inner}>
        {/* Top row */}
        <View style={styles.topRow}>
          <View style={[styles.avatar, { backgroundColor: subjectColor + "22" }]}>
            <Text style={[styles.avatarText, { color: subjectColor }]}>
              {(s.nickname || s.name).charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>{s.name}</Text>
            {s.nickname ? (
              <Text style={[styles.nickname, { color: colors.mutedForeground }]}>"{s.nickname}"</Text>
            ) : null}
          </View>
          <View style={{ gap: 4, alignItems: "flex-end" }}>
            <Badge label={statusLabel} color={statusColor} />
            <Badge label={s.subject} color={subjectColor} />
          </View>
          <Feather name="chevron-right" size={16} color={colors.mutedForeground} style={{ marginLeft: 8 }} />
        </View>

        {/* Summary row */}
        <View style={styles.summaryRow}>
          <InfoPill icon="user" label={s.teacher || "—"} color={colors.mutedForeground} />
          <InfoPill icon="calendar" label={`${s.day} ${s.time}`} color={colors.mutedForeground} />
          <InfoPill icon="credit-card" label={payLabel} color={payColor} />
          {att.total > 0 && (
            <InfoPill icon="check-square" label={`${att.percent}%`} color={attColor} />
          )}
        </View>

        {/* Attendance bar (only if we have records) */}
        {att.total > 0 && (
          <View style={styles.attRow}>
            <View style={[styles.attTrack, { backgroundColor: colors.muted }]}>
              <View style={[styles.attFill, { width: `${att.percent}%` as any, backgroundColor: attColor }]} />
            </View>
            <Text style={[styles.attLabel, { color: attColor }]}>
              {att.present}/{att.total} {t.present}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

function InfoPill({ icon, label, color }: { icon: string; label: string; color: string }) {
  return (
    <View style={pillSt.wrap}>
      <Feather name={icon as any} size={10} color={color} />
      <Text style={[pillSt.text, { color }]} numberOfLines={1}>{label}</Text>
    </View>
  );
}

const pillSt = StyleSheet.create({
  wrap: { flexDirection: "row", alignItems: "center", gap: 4 },
  text: { fontSize: 10, fontFamily: "Inter_500Medium" },
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 16, borderWidth: 1, overflow: "hidden",
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  strip: { width: 4 },
  inner: { flex: 1, padding: 14 },
  topRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10 },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 18, fontFamily: "Inter_700Bold" },
  name: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  nickname: { fontSize: 11, fontFamily: "Inter_400Regular", fontStyle: "italic", marginTop: 1 },
  summaryRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 6 },
  attRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  attTrack: { flex: 1, height: 4, borderRadius: 99, overflow: "hidden", maxWidth: 120 },
  attFill: { height: "100%", borderRadius: 99 },
  attLabel: { fontSize: 10, fontFamily: "Inter_700Bold" },
});
