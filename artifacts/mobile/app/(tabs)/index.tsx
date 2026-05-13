import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useSettings } from "@/context/SettingsContext";
import { useApp } from "@/context/AppContext";
import { useRouter } from "expo-router";
import { GlassCard } from "@/components/GlassCard";
import { StatCard } from "@/components/StatCard";
import { TaskItem } from "@/components/TaskItem";
import { ProgressBar } from "@/components/ProgressBar";
import { SectionHeader } from "@/components/SectionHeader";
import { AddModal } from "@/components/AddModal";
import { SettingsModal } from "@/components/SettingsModal";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DAYS_EN = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, theme } = useSettings();
  const { tasks, students, properties, projects, goals, reminders, addTask, toggleTask, deleteTask } = useApp();
  const router = useRouter();
  const [addVisible, setAddVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [search, setSearch] = useState("");

  const now = new Date();
  const dateStr = `${DAYS_EN[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;

  const todayTasks = tasks.filter(t =>
    search ? t.title.toLowerCase().includes(search.toLowerCase()) : true
  );
  const doneTasks = todayTasks.filter(t => t.done).length;
  const progress = todayTasks.length > 0 ? doneTasks / todayTasks.length : 0;

  const activeStudents = students.filter(s => s.status === "active").length;
  const availableProps = properties.filter(p => p.status === "available").length;
  const activeProjects = projects.filter(p => p.status === "in_progress").length;

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topInset + 16, paddingBottom: bottomInset + 100 },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.brand, { color: colors.primary }]}>{t.brand}</Text>
            <Text style={[styles.date, { color: colors.mutedForeground }]}>{dateStr}</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/(tabs)/productivity"); }}
              style={[styles.avatar, { backgroundColor: "#8B5CF622", borderColor: "#8B5CF644", marginRight: 8 }]}
            >
              <Feather name="bell" size={18} color="#8B5CF6" />
              {reminders.filter(r => r.enabled && !r.completed).length > 0 && (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>
                    {reminders.filter(r => r.enabled && !r.completed).length}
                  </Text>
                </View>
              )}
            </Pressable>
            <Pressable
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSettingsVisible(true); }}
              style={[styles.avatar, { backgroundColor: colors.primary + "22", borderColor: colors.primary + "44" }]}
            >
              <Feather name="settings" size={18} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        {/* Search */}
        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder={t.searchTasks}
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <Pressable onPress={() => setSearch("")} hitSlop={8}>
              <Feather name="x" size={14} color={colors.mutedForeground} />
            </Pressable>
          ) : null}
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatCard icon="users" label={t.students} value={activeStudents} color={colors.primary} />
          <View style={{ width: 10 }} />
          <StatCard icon="home" label={t.properties} value={availableProps} color={colors.accent} />
          <View style={{ width: 10 }} />
          <StatCard icon="briefcase" label={t.projects} value={activeProjects} color="#8B5CF6" />
        </View>

        {/* Productivity Score */}
        <GlassCard style={styles.scoreCard}>
          <View style={styles.scoreHeader}>
            <View>
              <Text style={[styles.scoreLabel, { color: colors.mutedForeground }]}>{t.todayProgress}</Text>
              <Text style={[styles.scoreValue, { color: colors.foreground }]}>
                {doneTasks}/{todayTasks.length} {t.tasksLabel}
              </Text>
            </View>
            <View style={[styles.percentBadge, { backgroundColor: colors.primary + "22" }]}>
              <Text style={[styles.percentText, { color: colors.primary }]}>
                {Math.round(progress * 100)}%
              </Text>
            </View>
          </View>
          <View style={{ marginTop: 12 }}>
            <ProgressBar progress={progress} />
          </View>
        </GlassCard>

        {/* Goals Overview */}
        <SectionHeader title={t.weeklyGoals} />
        <GlassCard>
          {goals.map((g, i) => (
            <View
              key={g.id}
              style={[
                styles.goalRow,
                i < goals.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.goalTitle, { color: colors.foreground }]} numberOfLines={1}>{g.title}</Text>
                <View style={{ marginTop: 6 }}>
                  <ProgressBar
                    progress={g.progress / g.target}
                    color={
                      g.category === "college" ? colors.primary :
                      g.category === "royalhomes" ? colors.accent :
                      g.category === "aama" ? "#8B5CF6" : "#EC4899"
                    }
                    height={5}
                  />
                </View>
              </View>
              <Text style={[styles.goalVal, { color: colors.mutedForeground }]}>
                {g.progress}/{g.target}
              </Text>
            </View>
          ))}
        </GlassCard>

        {/* Tasks */}
        <View style={{ marginTop: 18 }}>
          <SectionHeader
            title={t.todaysTasks}
            onAction={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setAddVisible(true); }}
            actionLabel={`+ ${t.add}`}
          />
          <GlassCard>
            {todayTasks.length === 0 && (
              <View style={styles.emptyWrap}>
                <Feather name="check-square" size={28} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{t.noTasks}</Text>
              </View>
            )}
            {todayTasks.map(task => (
              <TaskItem
                key={task.id}
                title={task.title}
                done={task.done}
                onToggle={() => toggleTask(task.id)}
                onDelete={() => deleteTask(task.id)}
                accent={
                  task.category === "college" ? colors.primary :
                  task.category === "royalhomes" ? colors.accent :
                  task.category === "aama" ? "#8B5CF6" : "#EC4899"
                }
              />
            ))}
          </GlassCard>
        </View>

        {/* Upcoming Reminders Widget */}
        {reminders.filter(r => r.enabled && !r.completed).length > 0 && (
          <View style={{ marginTop: 18 }}>
            <SectionHeader
              title={t.upcomingReminders}
              onAction={() => router.push("/(tabs)/productivity")}
              actionLabel="View All →"
            />
            <GlassCard>
              {reminders
                .filter(r => r.enabled && !r.completed)
                .sort((a, b) => a.time.localeCompare(b.time))
                .slice(0, 3)
                .map((r, i, arr) => {
                  const pColor = r.priority === "high" ? "#EF4444" : r.priority === "medium" ? "#F59E0B" : "#22C55E";
                  return (
                    <View
                      key={r.id}
                      style={[
                        styles.reminderRow,
                        i < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                      ]}
                    >
                      <View style={[styles.reminderDot, { backgroundColor: pColor + "22" }]}>
                        <Feather name="bell" size={12} color={pColor} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.reminderTitle, { color: colors.foreground }]} numberOfLines={1}>{r.title}</Text>
                        <Text style={[styles.reminderTime, { color: colors.mutedForeground }]}>{r.time} · {r.category}</Text>
                      </View>
                      <View style={[styles.repeatBadge, { backgroundColor: colors.muted }]}>
                        <Text style={[styles.repeatText, { color: colors.mutedForeground }]}>{r.repeatType}</Text>
                      </View>
                    </View>
                  );
                })}
            </GlassCard>
          </View>
        )}

        {/* Business Snapshot */}
        <View style={{ marginTop: 18 }}>
          <SectionHeader title={t.businessSnapshot} />
          <View style={styles.snapshotGrid}>
            {[
              { label: t.collegeTitle, icon: "book-open", color: colors.primary, val: `${activeStudents} ${t.students}` },
              { label: t.realEstateTitle, icon: "home", color: colors.accent, val: `${availableProps} ${t.properties}` },
              { label: t.aamaTitle, icon: "layers", color: "#8B5CF6", val: `${activeProjects} ${t.aamaActive}` },
              { label: t.personalTitle, icon: "user", color: "#EC4899", val: "✓" },
            ].map(item => (
              <GlassCard key={item.label} style={styles.snapshotCard} padding={14}>
                <View style={[styles.snapIcon, { backgroundColor: item.color + "22" }]}>
                  <Feather name={item.icon as any} size={18} color={item.color} />
                </View>
                <Text style={[styles.snapLabel, { color: colors.mutedForeground }]} numberOfLines={1}>{item.label}</Text>
                <Text style={[styles.snapVal, { color: colors.foreground }]}>{item.val}</Text>
              </GlassCard>
            ))}
          </View>
        </View>
      </ScrollView>

      <AddModal
        visible={addVisible}
        title={t.addTask}
        fields={[{ key: "title", label: t.addTask, placeholder: t.taskPlaceholder }]}
        onClose={() => setAddVisible(false)}
        onSubmit={v => {
          if (v.title?.trim()) addTask({ title: v.title.trim(), done: false, category: "home" });
        }}
      />
      <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 18 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  brand: { fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: 2 },
  date: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  avatar: { width: 42, height: 42, borderRadius: 21, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  searchBox: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, gap: 10, marginBottom: 18 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  statsRow: { flexDirection: "row", marginBottom: 16 },
  scoreCard: { marginBottom: 18 },
  scoreHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  scoreLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  scoreValue: { fontSize: 16, fontFamily: "Inter_700Bold", marginTop: 2 },
  percentBadge: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  percentText: { fontSize: 18, fontFamily: "Inter_700Bold" },
  goalRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10, gap: 12 },
  goalTitle: { fontSize: 13, fontFamily: "Inter_500Medium" },
  goalVal: { fontSize: 12, fontFamily: "Inter_500Medium", minWidth: 40, textAlign: "right" },
  emptyWrap: { alignItems: "center", paddingVertical: 24, gap: 8 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  snapshotGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  snapshotCard: { width: "47%", gap: 6 },
  snapIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  snapLabel: { fontSize: 10, fontFamily: "Inter_500Medium", letterSpacing: 0.3 },
  snapVal: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  headerActions: { flexDirection: "row", alignItems: "center" },
  bellBadge: { position: "absolute", top: -4, right: -4, backgroundColor: "#EF4444", borderRadius: 99, minWidth: 16, height: 16, alignItems: "center", justifyContent: "center", paddingHorizontal: 3 },
  bellBadgeText: { color: "#fff", fontSize: 9, fontFamily: "Inter_700Bold" },
  reminderRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  reminderDot: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  reminderTitle: { fontSize: 13, fontFamily: "Inter_500Medium" },
  reminderTime: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  repeatBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  repeatText: { fontSize: 10, fontFamily: "Inter_500Medium" },
});
