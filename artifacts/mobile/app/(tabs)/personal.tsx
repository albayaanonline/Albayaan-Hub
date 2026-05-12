import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useSettings } from "@/context/SettingsContext";
import { useApp } from "@/context/AppContext";
import { GlassCard } from "@/components/GlassCard";
import { TaskItem } from "@/components/TaskItem";
import { ProgressBar } from "@/components/ProgressBar";
import { SectionHeader } from "@/components/SectionHeader";
import { AddModal } from "@/components/AddModal";

const PINK = "#EC4899";

export default function PersonalScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useSettings();
  const { habitLog, tasks, togglePrayer, updateHabit, addTask, toggleTask, deleteTask } = useApp();
  const [addTaskVisible, setAddTaskVisible] = useState(false);
  const [sleepModalVisible, setSleepModalVisible] = useState(false);
  const [quranModalVisible, setQuranModalVisible] = useState(false);

  const personalTasks = tasks.filter(task => task.category === "personal");
  const prayersDone = habitLog.prayers.filter(p => p.done).length;

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : 0;

  const habits = [
    { label: t.english2, icon: "book", value: habitLog.englishMinutes, target: 30, unit: "min", color: "#3B82F6", onAdd: () => updateHabit({ englishMinutes: Math.min(habitLog.englishMinutes + 10, 120) }) },
    { label: t.coding2, icon: "code", value: habitLog.codingMinutes, target: 60, unit: "min", color: "#22C55E", onAdd: () => updateHabit({ codingMinutes: Math.min(habitLog.codingMinutes + 15, 180) }) },
    { label: t.sleep, icon: "moon", value: habitLog.sleepHours, target: 8, unit: "hrs", color: "#8B5CF6", onAdd: () => setSleepModalVisible(true) },
    { label: t.meals, icon: "coffee", value: habitLog.mealsLogged, target: 3, unit: "meals", color: "#F59E0B", onAdd: () => updateHabit({ mealsLogged: Math.min(habitLog.mealsLogged + 1, 5) }) },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topInset + 16, paddingBottom: bottomInset + 100 },
        ]}
      >
        <View style={styles.pageHeader}>
          <View style={[styles.iconBig, { backgroundColor: PINK + "22" }]}>
            <Feather name="user" size={22} color={PINK} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.foreground }]}>{t.personalTitle}</Text>
            <Text style={[styles.sub, { color: colors.mutedForeground }]}>{t.personalSub}</Text>
          </View>
        </View>

        {/* Prayer Tracker */}
        <SectionHeader title={t.prayerTracker} />
        <GlassCard style={{ marginBottom: 18 }}>
          <View style={styles.prayerSummary}>
            <Text style={[styles.prayerCount, { color: PINK }]}>{prayersDone}/5</Text>
            <Text style={[styles.prayerLabel, { color: colors.mutedForeground }]}>{t.prayersCompleted}</Text>
          </View>
          <ProgressBar progress={prayersDone / 5} color={PINK} height={8} />
          <View style={styles.prayerGrid}>
            {habitLog.prayers.map(p => (
              <Pressable
                key={p.name}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); togglePrayer(p.name); }}
                style={[
                  styles.prayerChip,
                  { backgroundColor: p.done ? PINK + "22" : colors.muted, borderColor: p.done ? PINK : colors.border, borderWidth: 1 },
                ]}
              >
                <Feather name={p.done ? "check-circle" : "circle"} size={14} color={p.done ? PINK : colors.mutedForeground} />
                <Text style={[styles.prayerName, { color: p.done ? PINK : colors.mutedForeground }]}>{p.name}</Text>
              </Pressable>
            ))}
          </View>
        </GlassCard>

        {/* Quran */}
        <SectionHeader title={t.quranHizbi} onAction={() => setQuranModalVisible(true)} actionLabel={t.update} />
        <GlassCard style={{ marginBottom: 18 }}>
          <View style={styles.quranRow}>
            <View style={[styles.quranIcon, { backgroundColor: "#22C55E22" }]}>
              <Feather name="book" size={22} color="#22C55E" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={[styles.quranPages, { color: colors.foreground }]}>
                {habitLog.quranPages}
                <Text style={[styles.quranTarget, { color: colors.mutedForeground }]}> / {habitLog.targetPages} {t.pagesRead}</Text>
              </Text>
              <View style={{ marginTop: 8 }}>
                <ProgressBar progress={habitLog.quranPages / Math.max(1, habitLog.targetPages)} color="#22C55E" />
              </View>
            </View>
          </View>
        </GlassCard>

        {/* Daily Habits */}
        <SectionHeader title={t.dailyHabits} />
        <View style={{ gap: 10, marginBottom: 18 }}>
          {habits.map(h => (
            <GlassCard key={h.label} padding={14}>
              <View style={styles.habitRow}>
                <View style={[styles.habitIcon, { backgroundColor: h.color + "22" }]}>
                  <Feather name={h.icon as any} size={18} color={h.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.habitLabel, { color: colors.foreground }]}>{h.label}</Text>
                  <View style={{ marginTop: 6 }}>
                    <ProgressBar progress={h.value / h.target} color={h.color} height={5} />
                  </View>
                </View>
                <Text style={[styles.habitVal, { color: h.color }]}>{h.value}/{h.target} {h.unit}</Text>
                <Pressable
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); h.onAdd(); }}
                  style={[styles.plusBtn, { backgroundColor: h.color + "22" }]}
                >
                  <Feather name="plus" size={14} color={h.color} />
                </Pressable>
              </View>
            </GlassCard>
          ))}
        </View>

        {/* Personal Goals */}
        <SectionHeader
          title={t.personalGoals}
          onAction={() => setAddTaskVisible(true)}
          actionLabel={`+ ${t.add}`}
        />
        <GlassCard style={{ marginBottom: 18 }}>
          {personalTasks.length === 0 && (
            <View style={styles.empty}>
              <Feather name="target" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{t.noTasks}</Text>
            </View>
          )}
          {personalTasks.map(task => (
            <TaskItem
              key={task.id}
              title={task.title}
              done={task.done}
              onToggle={() => toggleTask(task.id)}
              onDelete={() => deleteTask(task.id)}
              accent={PINK}
            />
          ))}
        </GlassCard>

        {/* Focus Mode */}
        <GlassCard style={{ marginBottom: 18 }}>
          <View style={styles.focusRow}>
            <View style={[styles.focusIcon, { backgroundColor: colors.accent + "22" }]}>
              <Feather name="zap" size={20} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.focusTitle, { color: colors.foreground }]}>{t.focusMode}</Text>
              <Text style={[styles.focusSub, { color: colors.mutedForeground }]}>{t.focusSub}</Text>
            </View>
            <View style={[styles.focusBadge, { backgroundColor: colors.accent + "22" }]}>
              <Text style={[styles.focusBadgeText, { color: colors.accent }]}>{t.comingSoon}</Text>
            </View>
          </View>
        </GlassCard>
      </ScrollView>

      <AddModal
        visible={addTaskVisible}
        title={t.addGoal}
        fields={[{ key: "title", label: t.personalGoals, placeholder: t.goalPlaceholder }]}
        onClose={() => setAddTaskVisible(false)}
        onSubmit={v => {
          if (v.title?.trim()) addTask({ title: v.title.trim(), done: false, category: "personal" });
        }}
      />
      <AddModal
        visible={sleepModalVisible}
        title={t.logSleep}
        fields={[{ key: "hours", label: t.hoursSlept, numeric: true }]}
        onClose={() => setSleepModalVisible(false)}
        onSubmit={v => {
          const h = Number(v.hours);
          if (h > 0) updateHabit({ sleepHours: Math.min(h, 12) });
        }}
      />
      <AddModal
        visible={quranModalVisible}
        title={t.updateQuran}
        fields={[
          { key: "pages", label: t.pagesRead, numeric: true },
          { key: "target", label: t.dailyTarget, numeric: true },
        ]}
        onClose={() => setQuranModalVisible(false)}
        onSubmit={v => {
          const pages = Number(v.pages);
          const target = Number(v.target);
          updateHabit({
            quranPages: pages > 0 ? pages : habitLog.quranPages,
            targetPages: target > 0 ? target : habitLog.targetPages,
          });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 18 },
  pageHeader: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 18 },
  iconBig: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  sub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  prayerSummary: { flexDirection: "row", alignItems: "baseline", gap: 6, marginBottom: 10 },
  prayerCount: { fontSize: 28, fontFamily: "Inter_700Bold" },
  prayerLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  prayerGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 },
  prayerChip: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 7 },
  prayerName: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  quranRow: { flexDirection: "row", alignItems: "center" },
  quranIcon: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  quranPages: { fontSize: 22, fontFamily: "Inter_700Bold" },
  quranTarget: { fontSize: 14, fontFamily: "Inter_400Regular" },
  habitRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  habitIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  habitLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  habitVal: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "right", minWidth: 60 },
  plusBtn: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  focusRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  focusIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  focusTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  focusSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2, lineHeight: 16 },
  focusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  focusBadgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  empty: { alignItems: "center", paddingVertical: 24, gap: 8 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
});
