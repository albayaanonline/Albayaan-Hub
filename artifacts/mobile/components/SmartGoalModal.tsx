import React, { useState, useEffect } from "react";
import {
  Modal, View, Text, StyleSheet, Pressable, ScrollView,
  TextInput, KeyboardAvoidingView, Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp, SmartGoal } from "@/context/AppContext";

const PERIOD_OPTIONS: Array<{ key: SmartGoal["period"]; label: string; color: string }> = [
  { key: "daily", label: "Daily", color: "#22C55E" },
  { key: "weekly", label: "Weekly", color: "#3B82F6" },
  { key: "monthly", label: "Monthly", color: "#F59E0B" },
];

const PRIORITY_OPTIONS: Array<{ key: SmartGoal["priority"]; label: string; color: string }> = [
  { key: "high", label: "High", color: "#EF4444" },
  { key: "medium", label: "Medium", color: "#F59E0B" },
  { key: "low", label: "Low", color: "#22C55E" },
];

const CATEGORY_OPTIONS: Array<{ key: SmartGoal["category"]; label: string; color: string }> = [
  { key: "college", label: "College", color: "#22C55E" },
  { key: "royalhomes", label: "Real Estate", color: "#F59E0B" },
  { key: "aama", label: "AAMA", color: "#8B5CF6" },
  { key: "personal", label: "Personal", color: "#EC4899" },
  { key: "general", label: "General", color: "#3B82F6" },
];

const blank = (): Omit<SmartGoal, "id"> => ({
  title: "",
  period: "daily",
  progress: 0,
  target: 1,
  unit: "",
  category: "personal",
  priority: "medium",
  notes: "",
  deadline: "",
  completed: false,
});

interface Props {
  visible: boolean;
  editing?: SmartGoal | null;
  onClose: () => void;
}

export function SmartGoalModal({ visible, editing, onClose }: Props) {
  const colors = useColors();
  const { addSmartGoal, updateSmartGoal } = useApp();
  const [form, setForm] = useState(blank());

  useEffect(() => {
    if (editing) {
      const { id: _id, ...rest } = editing;
      setForm(rest);
    } else {
      setForm(blank());
    }
  }, [editing, visible]);

  const set = (k: string, v: any) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSave = () => {
    if (!form.title.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (editing) {
      updateSmartGoal(editing.id, form);
    } else {
      addSmartGoal(form);
    }
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <Pressable style={styles.overlay} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              {editing ? "Edit Goal" : "New Goal"}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Feather name="x" size={20} color={colors.mutedForeground} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Goal Title</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              value={form.title}
              onChangeText={v => set("title", v)}
              placeholder="e.g. Read Quran 5 pages"
              placeholderTextColor={colors.mutedForeground}
            />

            {/* Period */}
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Period</Text>
            <View style={styles.chips}>
              {PERIOD_OPTIONS.map(o => (
                <Pressable
                  key={o.key}
                  onPress={() => set("period", o.key)}
                  style={[
                    styles.chip,
                    { borderColor: colors.border, backgroundColor: colors.muted },
                    form.period === o.key && { backgroundColor: o.color + "22", borderColor: o.color },
                  ]}
                >
                  <Text style={[styles.chipText, { color: form.period === o.key ? o.color : colors.mutedForeground }]}>
                    {o.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Target + Unit */}
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: colors.mutedForeground }]}>Target</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                  value={form.target.toString()}
                  onChangeText={v => set("target", parseInt(v) || 1)}
                  keyboardType="numeric"
                  placeholderTextColor={colors.mutedForeground}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.label, { color: colors.mutedForeground }]}>Unit</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                  value={form.unit}
                  onChangeText={v => set("unit", v)}
                  placeholder="pages, tasks..."
                  placeholderTextColor={colors.mutedForeground}
                />
              </View>
            </View>

            {/* Progress */}
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Current Progress</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              value={form.progress.toString()}
              onChangeText={v => set("progress", parseInt(v) || 0)}
              keyboardType="numeric"
              placeholderTextColor={colors.mutedForeground}
            />

            {/* Category */}
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Category</Text>
            <View style={styles.chips}>
              {CATEGORY_OPTIONS.map(o => (
                <Pressable
                  key={o.key}
                  onPress={() => set("category", o.key)}
                  style={[
                    styles.chip,
                    { borderColor: colors.border, backgroundColor: colors.muted },
                    form.category === o.key && { backgroundColor: o.color + "22", borderColor: o.color },
                  ]}
                >
                  <Text style={[styles.chipText, { color: form.category === o.key ? o.color : colors.mutedForeground }]}>
                    {o.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Priority */}
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Priority</Text>
            <View style={styles.chips}>
              {PRIORITY_OPTIONS.map(o => (
                <Pressable
                  key={o.key}
                  onPress={() => set("priority", o.key)}
                  style={[
                    styles.chip,
                    { borderColor: colors.border, backgroundColor: colors.muted },
                    form.priority === o.key && { backgroundColor: o.color + "22", borderColor: o.color },
                  ]}
                >
                  <View style={[styles.dot, { backgroundColor: o.color }]} />
                  <Text style={[styles.chipText, { color: form.priority === o.key ? o.color : colors.mutedForeground }]}>
                    {o.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Notes */}
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Notes (optional)</Text>
            <TextInput
              style={[styles.input, styles.multiline, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              value={form.notes}
              onChangeText={v => set("notes", v)}
              placeholder="Add any notes..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </ScrollView>

          <View style={styles.footer}>
            <Pressable onPress={onClose} style={[styles.btn, { backgroundColor: colors.muted }]}>
              <Text style={[styles.btnText, { color: colors.mutedForeground }]}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              style={[styles.btn, styles.btnPrimary, !form.title.trim() && { opacity: 0.5 }]}
            >
              <Feather name="target" size={15} color="#fff" />
              <Text style={[styles.btnText, { color: "#fff" }]}>{editing ? "Update" : "Add Goal"}</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1 },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, maxHeight: "92%", paddingBottom: 32 },
  handle: { width: 40, height: 4, borderRadius: 99, alignSelf: "center", marginTop: 10, marginBottom: 4 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingVertical: 14 },
  title: { fontSize: 18, fontFamily: "Inter_700Bold" },
  body: { paddingHorizontal: 20, paddingBottom: 12 },
  label: { fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 8, marginTop: 16 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, fontFamily: "Inter_400Regular" },
  multiline: { height: 80, paddingTop: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  dot: { width: 6, height: 6, borderRadius: 99 },
  row: { flexDirection: "row" },
  footer: { flexDirection: "row", gap: 10, paddingHorizontal: 20, paddingTop: 16 },
  btn: { flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 },
  btnPrimary: { backgroundColor: "#22C55E" },
  btnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
