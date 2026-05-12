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
import { useSettings } from "@/context/SettingsContext";
import { Student, blankStudent } from "@/context/AppContext";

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
    <View style={chipSt.row}>
      {options.map(opt => {
        const active = opt === value;
        const col = getColor ? getColor(opt) : c.primary;
        return (
          <Pressable
            key={opt}
            onPress={() => onSelect(opt)}
            style={[chipSt.chip, { backgroundColor: active ? col + "22" : c.muted, borderColor: active ? col : c.border }]}
          >
            <Text style={[chipSt.text, { color: active ? col : c.mutedForeground }]}>
              {getLabel ? getLabel(opt) : opt}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const chipSt = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1 },
  text: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
});

export function StudentFormModal({ visible, initial, onClose, onSubmit, title }: StudentFormModalProps) {
  const colors = useColors();
  const { t } = useSettings();
  const [draft, setDraft] = useState<StudentDraft>(blankStudent(initial));

  useEffect(() => {
    if (visible) setDraft(blankStudent(initial));
  }, [visible]);

  const set = (k: keyof StudentDraft, v: string) => setDraft(prev => ({ ...prev, [k]: v }));

  const inp = (key: keyof StudentDraft, placeholder?: string, numeric?: boolean) => (
    <TextInput
      style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
      placeholder={placeholder ?? ""}
      placeholderTextColor={colors.mutedForeground}
      keyboardType={numeric ? "numeric" : "default"}
      value={String(draft[key] ?? "")}
      onChangeText={v => set(key, v)}
    />
  );

  const statusOptions: Array<{ val: Student["status"]; label: string; color: string }> = [
    { val: "active", label: t.active, color: "#22C55E" },
    { val: "pending", label: t.pending, color: "#F59E0B" },
    { val: "stopped", label: t.stopped, color: "#EF4444" },
  ];
  const payTypeOptions: Array<{ val: "monthly" | "daily"; label: string }> = [
    { val: "monthly", label: t.payMonthly },
    { val: "daily", label: t.payDaily },
  ];
  const payStatusOptions: Array<{ val: "paid" | "unpaid"; label: string; color: string }> = [
    { val: "paid", label: t.paid, color: "#22C55E" },
    { val: "unpaid", label: t.unpaid, color: "#EF4444" },
  ];

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <View style={{ marginBottom: 14 }}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      {children}
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose} />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.bottom}>
        <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.handleBar} />
          <View style={styles.header}>
            <Pressable onPress={onClose} style={[styles.backBtn, { backgroundColor: colors.muted }]} hitSlop={8}>
              <Feather name="arrow-left" size={18} color={colors.foreground} />
            </Pressable>
            <Text style={[styles.title, { color: colors.foreground }]}>{title ?? t.addStudent}</Text>
            <View style={{ width: 36 }} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Field label={t.fullName}>{inp("name", "e.g. Fatima Ahmed")}</Field>
            <Field label={t.nickname}>{inp("nickname", "e.g. Fatima")}</Field>
            <View style={styles.row2}>
              <View style={{ flex: 1 }}><Field label={t.phone}>{inp("phone", "+252...")}</Field></View>
              <View style={{ width: 12 }} />
              <View style={{ flex: 1 }}><Field label="WhatsApp">{inp("whatsapp", "+252...")}</Field></View>
            </View>
            <Field label={t.subject}>
              <ChipRow
                options={SUBJECTS}
                value={draft.subject}
                onSelect={v => set("subject", v)}
                colors={colors}
                getColor={v => v === "Qur'an" ? "#22C55E" : v === "English" ? "#3B82F6" : v === "Arabic" ? "#F59E0B" : v === "Coding" ? "#8B5CF6" : "#EC4899"}
              />
            </Field>
            <Field label={t.teacher}>{inp("teacher", "e.g. Ustaz Ahmed")}</Field>
            <Field label={t.day}>
              <ChipRow options={DAYS} value={draft.day} onSelect={v => set("day", v)} colors={colors} />
            </Field>
            <View style={styles.row2}>
              <View style={{ flex: 1 }}><Field label={t.time}>{inp("time", "09:00 AM")}</Field></View>
              <View style={{ width: 12 }} />
              <View style={{ flex: 1 }}><Field label={t.classStarted}>{inp("classStarted", "YYYY-MM-DD")}</Field></View>
            </View>
            <Field label={t.status}>
              <View style={chipSt.row}>
                {statusOptions.map(s => {
                  const active = draft.status === s.val;
                  return (
                    <Pressable key={s.val} onPress={() => set("status", s.val)}
                      style={[chipSt.chip, { backgroundColor: active ? s.color + "22" : colors.muted, borderColor: active ? s.color : colors.border }]}>
                      <Text style={[chipSt.text, { color: active ? s.color : colors.mutedForeground }]}>{s.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Field>
            <Field label={t.device}>
              <ChipRow options={DEVICES} value={draft.device} onSelect={v => set("device", v)} colors={colors} />
            </Field>
            <Field label={t.paymentType}>
              <View style={chipSt.row}>
                {payTypeOptions.map(pt => {
                  const active = draft.paymentType === pt.val;
                  return (
                    <Pressable key={pt.val} onPress={() => set("paymentType", pt.val)}
                      style={[chipSt.chip, { backgroundColor: active ? colors.primary + "22" : colors.muted, borderColor: active ? colors.primary : colors.border }]}>
                      <Text style={[chipSt.text, { color: active ? colors.primary : colors.mutedForeground }]}>{pt.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Field>
            <View style={styles.row2}>
              <View style={{ flex: 1 }}><Field label={`${t.monthly} ($)`}>{inp("monthly", "50", true)}</Field></View>
              <View style={{ width: 12 }} />
              <View style={{ flex: 1 }}><Field label={`${t.daily} ($)`}>{inp("daily", "3", true)}</Field></View>
            </View>
            <Field label={t.payment}>
              <View style={chipSt.row}>
                {payStatusOptions.map(ps => {
                  const active = draft.paymentStatus === ps.val;
                  return (
                    <Pressable key={ps.val} onPress={() => set("paymentStatus", ps.val)}
                      style={[chipSt.chip, { backgroundColor: active ? ps.color + "22" : colors.muted, borderColor: active ? ps.color : colors.border }]}>
                      <Text style={[chipSt.text, { color: active ? ps.color : colors.mutedForeground }]}>{ps.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Field>
            <Field label={t.notes}>
              <TextInput
                style={[styles.input, styles.textarea, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder={`${t.notes}...`}
                placeholderTextColor={colors.mutedForeground}
                multiline numberOfLines={3}
                value={draft.notes}
                onChangeText={v => set("notes", v)}
              />
            </Field>
            <Pressable style={[styles.btn, { backgroundColor: colors.primary }]} onPress={() => { if (!draft.name.trim()) return; onSubmit(draft); onClose(); }}>
              <Feather name="save" size={16} color={colors.primaryForeground} />
              <Text style={[styles.btnText, { color: colors.primaryForeground }]}>{t.save}</Text>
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
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, padding: 20, maxHeight: "92%" },
  handleBar: { width: 36, height: 4, borderRadius: 99, backgroundColor: "rgba(128,128,128,0.3)", alignSelf: "center", marginBottom: 16 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  backBtn: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_500Medium", marginBottom: 6, letterSpacing: 0.2 },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, fontFamily: "Inter_400Regular" },
  textarea: { minHeight: 72, textAlignVertical: "top", paddingTop: 10 },
  row2: { flexDirection: "row" },
  btn: { borderRadius: 12, paddingVertical: 14, alignItems: "center", marginTop: 8, flexDirection: "row", justifyContent: "center", gap: 8 },
  btnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
