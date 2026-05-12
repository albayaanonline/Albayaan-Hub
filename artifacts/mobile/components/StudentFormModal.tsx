import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Student, blankStudent } from "@/context/AppContext";
import T from "@/constants/i18n";

type StudentDraft = Omit<Student, "id" | "joinedAt">;

interface StudentFormModalProps {
  visible: boolean;
  initial?: Partial<StudentDraft>;
  onClose: () => void;
  onSubmit: (s: StudentDraft) => void;
  title?: string;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SUBJECTS = ["English", "Arabic", "Qur'an", "Coding", "Grammar"];
const DEVICES = ["Android", "iPhone", "Laptop", "Tablet"];
const STATUSES: Array<{ val: Student["status"]; label: string; color: string }> = [
  { val: "active", label: "Active / Firfircoon", color: "#22C55E" },
  { val: "pending", label: "Pending / Sugaya", color: "#F59E0B" },
  { val: "stopped", label: "Stopped / Joojiyay", color: "#EF4444" },
];
const PAY_TYPES: Array<{ val: "monthly" | "daily"; label: string }> = [
  { val: "monthly", label: "Monthly / Bishiiba" },
  { val: "daily", label: "Daily / Maalinba" },
];
const PAY_STATUSES: Array<{ val: "paid" | "unpaid"; label: string; color: string }> = [
  { val: "paid", label: "Paid / La Bixiyay", color: "#22C55E" },
  { val: "unpaid", label: "Unpaid / Aan La Bixin", color: "#EF4444" },
];

function ChipRow<T extends string>({
  options,
  value,
  onSelect,
  colors: c,
  getLabel,
  getColor,
}: {
  options: T[];
  value: T;
  onSelect: (v: T) => void;
  colors: ReturnType<typeof useColors>;
  getLabel?: (v: T) => string;
  getColor?: (v: T) => string;
}) {
  return (
    <View style={chipStyles.row}>
      {options.map(opt => {
        const active = opt === value;
        const col = getColor ? getColor(opt) : c.primary;
        return (
          <Pressable
            key={opt}
            onPress={() => onSelect(opt)}
            style={[
              chipStyles.chip,
              {
                backgroundColor: active ? col + "22" : c.muted,
                borderColor: active ? col : c.border,
              },
            ]}
          >
            <Text style={[chipStyles.chipText, { color: active ? col : c.mutedForeground }]}>
              {getLabel ? getLabel(opt) : opt}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const chipStyles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1 },
  chipText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
});

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={fieldStyles.label}>{label}</Text>
      {children}
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  label: { fontSize: 11, fontFamily: "Inter_500Medium", color: "#64748B", marginBottom: 6, letterSpacing: 0.2 },
});

export function StudentFormModal({ visible, initial, onClose, onSubmit, title }: StudentFormModalProps) {
  const colors = useColors();
  const [draft, setDraft] = useState<StudentDraft>(blankStudent(initial));

  useEffect(() => {
    if (visible) setDraft(blankStudent(initial));
  }, [visible]);

  const set = (k: keyof StudentDraft, v: string) => setDraft(prev => ({ ...prev, [k]: v }));

  const input = (key: keyof StudentDraft, placeholder?: string, numeric?: boolean) => (
    <TextInput
      style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
      placeholder={placeholder ?? ""}
      placeholderTextColor={colors.mutedForeground}
      keyboardType={numeric ? "numeric" : "default"}
      value={String(draft[key] ?? "")}
      onChangeText={v => set(key, v)}
    />
  );

  const handleSubmit = () => {
    if (!draft.name.trim()) return;
    onSubmit(draft);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.bottom}
      >
        <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.handleBar} />
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              {title ?? "Add Student / Kudar Arday"}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Feather name="x" size={20} color={colors.mutedForeground} />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

            <Field label={T.fullName}>{input("name", "e.g. Fatima Ahmed")}</Field>
            <Field label={T.nickname}>{input("nickname", "e.g. Fatima")}</Field>

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Field label={T.phone}>{input("phone", "+252...")}</Field>
              </View>
              <View style={{ width: 12 }} />
              <View style={{ flex: 1 }}>
                <Field label="WhatsApp">{input("whatsapp", "+252...")}</Field>
              </View>
            </View>

            <Field label={T.subject}>
              <ChipRow
                options={SUBJECTS}
                value={draft.subject}
                onSelect={v => set("subject", v)}
                colors={colors}
                getColor={v => v === "Qur'an" ? "#22C55E" : v === "English" ? "#3B82F6" : v === "Arabic" ? "#F59E0B" : v === "Coding" ? "#8B5CF6" : "#EC4899"}
              />
            </Field>

            <Field label={T.teacher}>{input("teacher", "e.g. Ustaz Ahmed")}</Field>

            <Field label={T.day}>
              <ChipRow options={DAYS} value={draft.day} onSelect={v => set("day", v)} colors={colors} />
            </Field>

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Field label={T.time}>{input("time", "09:00 AM")}</Field>
              </View>
              <View style={{ width: 12 }} />
              <View style={{ flex: 1 }}>
                <Field label={T.classStarted}>{input("classStarted", "YYYY-MM-DD")}</Field>
              </View>
            </View>

            <Field label={T.status}>
              <View style={chipStyles.row}>
                {STATUSES.map(s => {
                  const active = draft.status === s.val;
                  return (
                    <Pressable
                      key={s.val}
                      onPress={() => set("status", s.val)}
                      style={[chipStyles.chip, { backgroundColor: active ? s.color + "22" : colors.muted, borderColor: active ? s.color : colors.border }]}
                    >
                      <Text style={[chipStyles.chipText, { color: active ? s.color : colors.mutedForeground }]}>{s.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Field>

            <Field label={T.device}>
              <ChipRow options={DEVICES} value={draft.device} onSelect={v => set("device", v)} colors={colors} />
            </Field>

            <Field label={T.paymentType}>
              <View style={chipStyles.row}>
                {PAY_TYPES.map(pt => {
                  const active = draft.paymentType === pt.val;
                  return (
                    <Pressable
                      key={pt.val}
                      onPress={() => set("paymentType", pt.val)}
                      style={[chipStyles.chip, { backgroundColor: active ? colors.primary + "22" : colors.muted, borderColor: active ? colors.primary : colors.border }]}
                    >
                      <Text style={[chipStyles.chipText, { color: active ? colors.primary : colors.mutedForeground }]}>{pt.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Field>

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Field label={`${T.monthly} ($)`}>{input("monthly", "50", true)}</Field>
              </View>
              <View style={{ width: 12 }} />
              <View style={{ flex: 1 }}>
                <Field label={`${T.daily} ($)`}>{input("daily", "3", true)}</Field>
              </View>
            </View>

            <Field label={T.payment}>
              <View style={chipStyles.row}>
                {PAY_STATUSES.map(ps => {
                  const active = draft.paymentStatus === ps.val;
                  return (
                    <Pressable
                      key={ps.val}
                      onPress={() => set("paymentStatus", ps.val)}
                      style={[chipStyles.chip, { backgroundColor: active ? ps.color + "22" : colors.muted, borderColor: active ? ps.color : colors.border }]}
                    >
                      <Text style={[chipStyles.chipText, { color: active ? ps.color : colors.mutedForeground }]}>{ps.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Field>

            <Field label={T.notes}>
              <TextInput
                style={[styles.input, styles.textarea, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="Notes / Xusuusin..."
                placeholderTextColor={colors.mutedForeground}
                multiline
                numberOfLines={3}
                value={draft.notes}
                onChangeText={v => set("notes", v)}
              />
            </Field>

            <Pressable
              style={[styles.btn, { backgroundColor: colors.primary }]}
              onPress={handleSubmit}
            >
              <Feather name="save" size={16} color={colors.primaryForeground} />
              <Text style={[styles.btnText, { color: colors.primaryForeground }]}>
                {T.save}
              </Text>
            </Pressable>
            <View style={{ height: 32 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)" },
  bottom: { position: "absolute", bottom: 0, left: 0, right: 0 },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
    maxHeight: "92%",
  },
  handleBar: {
    width: 36, height: 4, borderRadius: 99,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignSelf: "center", marginBottom: 16,
  },
  header: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 20,
  },
  title: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  input: {
    borderRadius: 10, borderWidth: 1,
    paddingHorizontal: 14, paddingVertical: 11,
    fontSize: 14, fontFamily: "Inter_400Regular",
  },
  textarea: { minHeight: 72, textAlignVertical: "top", paddingTop: 10 },
  row2: { flexDirection: "row" },
  btn: {
    borderRadius: 12, paddingVertical: 14,
    alignItems: "center", marginTop: 8,
    flexDirection: "row", justifyContent: "center", gap: 8,
  },
  btnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
