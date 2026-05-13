import React, { useState, useEffect } from "react";
import {
  Modal, View, Text, StyleSheet, Pressable, ScrollView,
  TextInput, Switch, KeyboardAvoidingView, Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp, Reminder } from "@/context/AppContext";

const REPEAT_OPTIONS: Array<{ key: Reminder["repeatType"]; label: string }> = [
  { key: "none", label: "Once" },
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
];

const PRIORITY_OPTIONS: Array<{ key: Reminder["priority"]; label: string; color: string }> = [
  { key: "high", label: "High", color: "#EF4444" },
  { key: "medium", label: "Medium", color: "#F59E0B" },
  { key: "low", label: "Low", color: "#22C55E" },
];

const CATEGORIES = ["Prayer", "College", "Real Estate", "AAMA", "Personal", "Health", "Finance", "Other"];

const blank = (): Omit<Reminder, "id" | "createdAt"> => ({
  title: "",
  time: "09:00",
  repeatType: "daily",
  priority: "medium",
  category: "Personal",
  enabled: true,
  completed: false,
});

interface Props {
  visible: boolean;
  editing?: Reminder | null;
  onClose: () => void;
}

export function ReminderModal({ visible, editing, onClose }: Props) {
  const colors = useColors();
  const { addReminder, updateReminder } = useApp();
  const [form, setForm] = useState(blank());

  useEffect(() => {
    if (editing) {
      const { id: _id, createdAt: _c, ...rest } = editing;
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
      updateReminder(editing.id, form);
    } else {
      addReminder(form);
    }
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <Pressable style={styles.overlay} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {/* Handle */}
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              {editing ? "Edit Reminder" : "New Reminder"}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Feather name="x" size={20} color={colors.mutedForeground} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {/* Title */}
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Reminder Title</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              value={form.title}
              onChangeText={v => set("title", v)}
              placeholder="e.g. Prayer Time"
              placeholderTextColor={colors.mutedForeground}
            />

            {/* Time */}
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Time (HH:MM)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              value={form.time}
              onChangeText={v => set("time", v)}
              placeholder="09:00"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="numbers-and-punctuation"
            />

            {/* Repeat */}
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Repeat</Text>
            <View style={styles.chips}>
              {REPEAT_OPTIONS.map(o => (
                <Pressable
                  key={o.key}
                  onPress={() => set("repeatType", o.key)}
                  style={[
                    styles.chip,
                    { borderColor: colors.border, backgroundColor: colors.muted },
                    form.repeatType === o.key && { backgroundColor: "#22C55E22", borderColor: "#22C55E" },
                  ]}
                >
                  <Text style={[styles.chipText, { color: form.repeatType === o.key ? "#22C55E" : colors.mutedForeground }]}>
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

            {/* Category */}
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Category</Text>
            <View style={styles.chips}>
              {CATEGORIES.map(c => (
                <Pressable
                  key={c}
                  onPress={() => set("category", c)}
                  style={[
                    styles.chip,
                    { borderColor: colors.border, backgroundColor: colors.muted },
                    form.category === c && { backgroundColor: "#F59E0B22", borderColor: "#F59E0B" },
                  ]}
                >
                  <Text style={[styles.chipText, { color: form.category === c ? "#F59E0B" : colors.mutedForeground }]}>
                    {c}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Enabled toggle */}
            <View style={styles.toggleRow}>
              <Text style={[styles.toggleLabel, { color: colors.foreground }]}>Reminder Enabled</Text>
              <Switch
                value={form.enabled}
                onValueChange={v => set("enabled", v)}
                trackColor={{ false: colors.muted, true: "#22C55E44" }}
                thumbColor={form.enabled ? "#22C55E" : colors.mutedForeground}
              />
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable onPress={onClose} style={[styles.btn, { backgroundColor: colors.muted }]}>
              <Text style={[styles.btnText, { color: colors.mutedForeground }]}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              style={[styles.btn, styles.btnPrimary, !form.title.trim() && { opacity: 0.5 }]}
            >
              <Feather name="bell" size={15} color="#fff" />
              <Text style={[styles.btnText, { color: "#fff" }]}>{editing ? "Update" : "Set Reminder"}</Text>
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
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  dot: { width: 6, height: 6, borderRadius: 99 },
  toggleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20 },
  toggleLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  footer: { flexDirection: "row", gap: 10, paddingHorizontal: 20, paddingTop: 16 },
  btn: { flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 },
  btnPrimary: { backgroundColor: "#22C55E" },
  btnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
