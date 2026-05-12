import React, { useState } from "react";
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useSettings } from "@/context/SettingsContext";
import { Student } from "@/context/AppContext";
import { Badge } from "@/components/Badge";
import { StudentFormModal } from "@/components/StudentFormModal";

interface StudentDetailModalProps {
  student: Student | null;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Student>) => void;
  onDelete: (id: string) => void;
}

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

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={[detailSec.wrap, { borderColor: colors.border }]}>
      <Text style={[detailSec.title, { color: colors.mutedForeground }]}>{title}</Text>
      {children}
    </View>
  );
}

const detailSec = StyleSheet.create({
  wrap: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 14 },
  title: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 12 },
});

function DetailField({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  const colors = useColors();
  return (
    <View style={dfStyles.wrap}>
      <Text style={[dfStyles.label, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[dfStyles.value, { color: valueColor ?? colors.foreground }]}>{value || "—"}</Text>
    </View>
  );
}

const dfStyles = StyleSheet.create({
  wrap: { marginBottom: 10 },
  label: { fontSize: 11, fontFamily: "Inter_500Medium", marginBottom: 2 },
  value: { fontSize: 14, fontFamily: "Inter_500Medium" },
});

export function StudentDetailModal({ student, onClose, onUpdate, onDelete }: StudentDetailModalProps) {
  const colors = useColors();
  const { t, formatCurrency } = useSettings();
  const [editVisible, setEditVisible] = useState(false);

  if (!student) return null;

  const statusColor = STATUS_COLOR[student.status];
  const subjectColor = SUBJECT_COLOR[student.subject] ?? colors.primary;

  const callPhone = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (student.phone) Linking.openURL(`tel:${student.phone}`);
  };

  const openWhatsApp = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const num = (student.whatsapp || student.phone).replace(/\D/g, "");
    if (num) Linking.openURL(`https://wa.me/${num}`);
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onDelete(student.id);
    onClose();
  };

  const statusLabel = student.status === "active" ? t.active : student.status === "pending" ? t.pending : t.stopped;
  const payLabel = student.paymentStatus === "paid" ? t.paid : t.unpaid;

  const feeAmount = student.paymentType === "monthly"
    ? Number(student.monthly || 0)
    : Number(student.daily || 0);

  return (
    <>
      <Modal visible={!!student} transparent animationType="slide" onRequestClose={onClose}>
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
            <Pressable onPress={onClose} style={[styles.backBtn, { backgroundColor: colors.muted }]} hitSlop={8}>
              <Feather name="arrow-left" size={20} color={colors.foreground} />
            </Pressable>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t.studentDetails}</Text>
            <View style={styles.headerActions}>
              <Pressable
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setEditVisible(true); }}
                style={[styles.iconBtn, { backgroundColor: colors.accent + "22" }]}
                hitSlop={8}
              >
                <Feather name="edit-2" size={16} color={colors.accent} />
              </Pressable>
              <Pressable
                onPress={handleDelete}
                style={[styles.iconBtn, { backgroundColor: "#EF444422" }]}
                hitSlop={8}
              >
                <Feather name="trash-2" size={16} color="#EF4444" />
              </Pressable>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* Profile Card */}
            <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.profileStrip, { backgroundColor: statusColor }]} />
              <View style={styles.profileInner}>
                <View style={[styles.avatar, { backgroundColor: subjectColor + "22" }]}>
                  <Text style={[styles.avatarText, { color: subjectColor }]}>
                    {(student.nickname || student.name).charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.profileName, { color: colors.foreground }]}>{student.name}</Text>
                  {student.nickname ? (
                    <Text style={[styles.profileNickname, { color: colors.mutedForeground }]}>"{student.nickname}"</Text>
                  ) : null}
                  <View style={styles.profileBadges}>
                    <Badge label={statusLabel} color={statusColor} />
                    <Badge label={student.subject} color={subjectColor} />
                  </View>
                </View>
              </View>
            </View>

            {/* Contact Actions */}
            <View style={styles.actionsRow}>
              <Pressable style={[styles.actionBtn, { backgroundColor: "#25D36622", borderColor: "#25D36644" }]} onPress={openWhatsApp}>
                <Feather name="message-circle" size={18} color="#25D366" />
                <Text style={[styles.actionBtnText, { color: "#25D366" }]}>{t.whatsapp}</Text>
              </Pressable>
              <Pressable style={[styles.actionBtn, { backgroundColor: "#3B82F622", borderColor: "#3B82F644" }]} onPress={callPhone}>
                <Feather name="phone" size={18} color="#3B82F6" />
                <Text style={[styles.actionBtnText, { color: "#3B82F6" }]}>{t.call}</Text>
              </Pressable>
            </View>

            {/* Academic Info */}
            <DetailSection title={`${t.subject} & ${t.teacher}`}>
              <View style={styles.fieldRow}>
                <View style={{ flex: 1 }}>
                  <DetailField label={t.subject} value={student.subject} valueColor={subjectColor} />
                </View>
                <View style={{ flex: 1 }}>
                  <DetailField label={t.teacher} value={student.teacher} />
                </View>
              </View>
              <View style={styles.fieldRow}>
                <View style={{ flex: 1 }}>
                  <DetailField label={t.day} value={student.day} />
                </View>
                <View style={{ flex: 1 }}>
                  <DetailField label={t.time} value={student.time} />
                </View>
              </View>
              <DetailField label={t.classStarted} value={student.classStarted} />
              <DetailField label={t.device} value={student.device} />
            </DetailSection>

            {/* Contact Info */}
            <DetailSection title={t.phone}>
              <View style={styles.fieldRow}>
                <View style={{ flex: 1 }}>
                  <DetailField label={t.phone} value={student.phone} />
                </View>
                <View style={{ flex: 1 }}>
                  <DetailField label="WhatsApp" value={student.whatsapp} />
                </View>
              </View>
            </DetailSection>

            {/* Payment */}
            <DetailSection title={t.payments}>
              <View style={styles.fieldRow}>
                <View style={{ flex: 1 }}>
                  <DetailField label={t.paymentType} value={student.paymentType === "monthly" ? t.payMonthly : t.payDaily} />
                </View>
                <View style={{ flex: 1 }}>
                  <DetailField
                    label={t.payment}
                    value={payLabel}
                    valueColor={student.paymentStatus === "paid" ? "#22C55E" : "#EF4444"}
                  />
                </View>
              </View>
              <View style={styles.fieldRow}>
                <View style={{ flex: 1 }}>
                  <DetailField label={`${t.monthly} ${t.payment}`} value={student.monthly ? formatCurrency(Number(student.monthly)) : "—"} />
                </View>
                <View style={{ flex: 1 }}>
                  <DetailField label={`${t.daily} ${t.payment}`} value={student.daily ? formatCurrency(Number(student.daily)) : "—"} />
                </View>
              </View>
            </DetailSection>

            {/* Notes */}
            {student.notes ? (
              <DetailSection title={t.notes}>
                <Text style={[styles.notesText, { color: colors.foreground }]}>{student.notes}</Text>
              </DetailSection>
            ) : null}
          </ScrollView>
        </View>
      </Modal>

      <StudentFormModal
        visible={editVisible}
        initial={student}
        onClose={() => setEditVisible(false)}
        onSubmit={updates => {
          onUpdate(student.id, updates);
          setEditVisible(false);
        }}
        title={t.edit}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 18, paddingTop: 60, paddingBottom: 16,
    borderBottomWidth: 1,
  },
  backBtn: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  headerActions: { flexDirection: "row", gap: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  scroll: { padding: 18, paddingBottom: 60 },
  profileCard: {
    borderRadius: 16, borderWidth: 1, overflow: "hidden",
    flexDirection: "row", marginBottom: 16,
  },
  profileStrip: { width: 5 },
  profileInner: { flex: 1, flexDirection: "row", alignItems: "center", gap: 14, padding: 16 },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 22, fontFamily: "Inter_700Bold" },
  profileName: { fontSize: 18, fontFamily: "Inter_700Bold" },
  profileNickname: { fontSize: 13, fontFamily: "Inter_400Regular", fontStyle: "italic", marginTop: 2 },
  profileBadges: { flexDirection: "row", gap: 6, flexWrap: "wrap", marginTop: 8 },
  actionsRow: { flexDirection: "row", gap: 12, marginBottom: 16 },
  actionBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, borderRadius: 12, borderWidth: 1, paddingVertical: 14,
  },
  actionBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  fieldRow: { flexDirection: "row", gap: 12 },
  notesText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
});
