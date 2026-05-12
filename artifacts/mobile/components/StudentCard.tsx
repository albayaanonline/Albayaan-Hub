import React, { useState } from "react";
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { Student } from "@/context/AppContext";
import { Badge } from "@/components/Badge";

const GREEN = "#22C55E";

const STATUS_COLOR: Record<Student["status"], string> = {
  active: "#22C55E",
  pending: "#F59E0B",
  stopped: "#EF4444",
};

const STATUS_LABEL: Record<Student["status"], string> = {
  active: "Active / Firfircoon",
  pending: "Pending / Sugaya",
  stopped: "Stopped / Joojiyay",
};

const SUBJECT_COLOR: Record<string, string> = {
  English: "#3B82F6",
  Arabic: "#F59E0B",
  "Qur'an": "#22C55E",
  Coding: "#8B5CF6",
  Grammar: "#EC4899",
};

const DEVICE_ICON: Record<string, string> = {
  Android: "smartphone",
  iPhone: "smartphone",
  Laptop: "monitor",
  Tablet: "tablet",
};

interface StudentCardProps {
  student: Student;
  onEdit: () => void;
  onDelete: () => void;
}

export function StudentCard({ student: s, onEdit, onDelete }: StudentCardProps) {
  const colors = useColors();
  const [expanded, setExpanded] = useState(false);

  const statusColor = STATUS_COLOR[s.status];
  const subjectColor = SUBJECT_COLOR[s.subject] ?? colors.primary;

  const callPhone = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (s.phone) Linking.openURL(`tel:${s.phone}`);
  };

  const openWhatsApp = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const num = (s.whatsapp || s.phone).replace(/\D/g, "");
    if (num) Linking.openURL(`https://wa.me/${num}`);
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Status strip */}
      <View style={[styles.strip, { backgroundColor: statusColor }]} />

      <View style={styles.inner}>
        {/* Top row */}
        <Pressable
          style={styles.topRow}
          onPress={() => {
            Haptics.selectionAsync();
            setExpanded(e => !e);
          }}
        >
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
            <Badge label={STATUS_LABEL[s.status]} color={statusColor} />
            <Badge label={s.subject} color={subjectColor} />
          </View>
          <Feather
            name={expanded ? "chevron-up" : "chevron-down"}
            size={16}
            color={colors.mutedForeground}
            style={{ marginLeft: 8 }}
          />
        </Pressable>

        {/* Summary row (always visible) */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Feather name="user" size={11} color={colors.mutedForeground} />
            <Text style={[styles.summaryText, { color: colors.mutedForeground }]} numberOfLines={1}>{s.teacher || "—"}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Feather name="calendar" size={11} color={colors.mutedForeground} />
            <Text style={[styles.summaryText, { color: colors.mutedForeground }]}>{s.day} {s.time}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Feather name="credit-card" size={11} color={s.paymentStatus === "paid" ? GREEN : "#EF4444"} />
            <Text style={[styles.summaryText, { color: s.paymentStatus === "paid" ? GREEN : "#EF4444" }]}>
              {s.paymentStatus === "paid" ? "Paid / La Bixiyay" : "Unpaid / Aan La Bixin"}
            </Text>
          </View>
        </View>

        {/* Expanded detail */}
        {expanded && (
          <View style={[styles.expandedSection, { borderTopColor: colors.border }]}>
            <View style={styles.detailGrid}>
              <DetailRow icon="smartphone" label="Device / Qalabka" value={s.device} colors={colors} />
              <DetailRow icon="dollar-sign" label="Payment Type / Lacag" value={`${s.paymentType === "monthly" ? "Monthly / Bishiiba" : "Daily / Maalinba"} — $${s.paymentType === "monthly" ? s.monthly : s.daily}`} colors={colors} />
              <DetailRow icon="calendar" label="Class Started / Bilowga" value={s.classStarted} colors={colors} />
              <DetailRow icon="phone" label="Phone / Telefoon" value={s.phone} colors={colors} />
              {s.notes ? <DetailRow icon="file-text" label="Notes / Xusuusin" value={s.notes} colors={colors} /> : null}
            </View>

            {/* Action buttons */}
            <View style={styles.actionsRow}>
              <Pressable
                style={[styles.actionBtn, { backgroundColor: "#25D366" + "22", borderColor: "#25D366" + "44" }]}
                onPress={openWhatsApp}
              >
                <Feather name="message-circle" size={15} color="#25D366" />
                <Text style={[styles.actionBtnText, { color: "#25D366" }]}>WhatsApp</Text>
              </Pressable>
              <Pressable
                style={[styles.actionBtn, { backgroundColor: "#3B82F6" + "22", borderColor: "#3B82F6" + "44" }]}
                onPress={callPhone}
              >
                <Feather name="phone" size={15} color="#3B82F6" />
                <Text style={[styles.actionBtnText, { color: "#3B82F6" }]}>Call / Wac</Text>
              </Pressable>
              <Pressable
                style={[styles.actionBtn, { backgroundColor: colors.accent + "22", borderColor: colors.accent + "44" }]}
                onPress={onEdit}
              >
                <Feather name="edit-2" size={15} color={colors.accent} />
                <Text style={[styles.actionBtnText, { color: colors.accent }]}>Edit / Bedel</Text>
              </Pressable>
              <Pressable
                style={[styles.actionBtn, { backgroundColor: "#EF4444" + "22", borderColor: "#EF4444" + "44" }]}
                onPress={onDelete}
              >
                <Feather name="trash-2" size={15} color="#EF4444" />
                <Text style={[styles.actionBtnText, { color: "#EF4444" }]}>Delete / Tirtir</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

function DetailRow({ icon, label, value, colors }: { icon: string; label: string; value: string; colors: ReturnType<typeof useColors> }) {
  return (
    <View style={detailStyles.row}>
      <Feather name={icon as any} size={12} color={colors.mutedForeground} style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        <Text style={[detailStyles.label, { color: colors.mutedForeground }]}>{label}</Text>
        <Text style={[detailStyles.value, { color: colors.foreground }]}>{value || "—"}</Text>
      </View>
    </View>
  );
}

const detailStyles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8, marginBottom: 8 },
  label: { fontSize: 10, fontFamily: "Inter_500Medium", letterSpacing: 0.2 },
  value: { fontSize: 13, fontFamily: "Inter_500Medium", marginTop: 1 },
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 16, borderWidth: 1,
    overflow: "hidden",
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  strip: { width: 4 },
  inner: { flex: 1, padding: 14 },
  topRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10 },
  avatar: {
    width: 42, height: 42, borderRadius: 21,
    alignItems: "center", justifyContent: "center",
  },
  avatarText: { fontSize: 18, fontFamily: "Inter_700Bold" },
  name: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  nickname: { fontSize: 12, fontFamily: "Inter_400Regular", fontStyle: "italic", marginTop: 2 },
  summaryRow: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  summaryItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  summaryText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  expandedSection: { borderTopWidth: 1, marginTop: 12, paddingTop: 12 },
  detailGrid: { gap: 0 },
  actionsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  actionBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    borderRadius: 8, borderWidth: 1,
    paddingHorizontal: 10, paddingVertical: 7,
  },
  actionBtnText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
});
