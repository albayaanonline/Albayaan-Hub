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
import { useApp } from "@/context/AppContext";
import { GlassCard } from "@/components/GlassCard";
import { StatCard } from "@/components/StatCard";
import { TaskItem } from "@/components/TaskItem";
import { ProgressBar } from "@/components/ProgressBar";
import { SectionHeader } from "@/components/SectionHeader";
import { AddModal } from "@/components/AddModal";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { tasks, students, properties, projects, goals, addTask, toggleTask, deleteTask } = useApp();
  const [addVisible, setAddVisible] = useState(false);
  const [search, setSearch] = useState("");

  const now = new Date();
  const dayName = DAYS[now.getDay()];
  const dateStr = `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;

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
            <Text style={[styles.brand, { color: colors.primary }]}>ALBAYAAN</Text>
            <Text style={[styles.date, { color: colors.mutedForeground }]}>{dateStr}</Text>
          </View>
          <View style={[styles.avatar, { backgroundColor: colors.primary + "22", borderColor: colors.primary + "44" }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>A</Text>
          </View>
        </View>

        {/* Search */}
        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search tasks..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatCard icon="users" label="Students" value={activeStudents} color={colors.primary} />
          <View style={{ width: 10 }} />
          <StatCard icon="home" label="Properties" value={availableProps} color={colors.accent} />
          <View style={{ width: 10 }} />
          <StatCard icon="briefcase" label="Projects" value={activeProjects} color="#8B5CF6" />
        </View>

        {/* Productivity Score */}
        <GlassCard style={styles.scoreCard}>
          <View style={styles.scoreHeader}>
            <View>
              <Text style={[styles.scoreLabel, { color: colors.mutedForeground }]}>Today's Progress</Text>
              <Text style={[styles.scoreValue, { color: colors.foreground }]}>
                {doneTasks}/{todayTasks.length} tasks done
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
        <SectionHeader title="Weekly Goals" />
        <GlassCard>
          {goals.map((g, i) => (
            <View key={g.id} style={[styles.goalRow, i < goals.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.goalTitle, { color: colors.foreground }]}>{g.title}</Text>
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
            title="Today's Tasks"
            onAction={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setAddVisible(true);
            }}
            actionLabel="+ Add"
          />
          <GlassCard>
            {todayTasks.length === 0 && (
              <View style={styles.emptyWrap}>
                <Feather name="check-square" size={28} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No tasks yet</Text>
              </View>
            )}
            {todayTasks.map(t => (
              <TaskItem
                key={t.id}
                title={t.title}
                done={t.done}
                onToggle={() => toggleTask(t.id)}
                onDelete={() => deleteTask(t.id)}
                accent={
                  t.category === "college" ? colors.primary :
                  t.category === "royalhomes" ? colors.accent :
                  t.category === "aama" ? "#8B5CF6" : "#EC4899"
                }
              />
            ))}
          </GlassCard>
        </View>

        {/* Business Snapshot */}
        <View style={{ marginTop: 18 }}>
          <SectionHeader title="Business Snapshot" />
          <View style={styles.snapshotGrid}>
            {[
              { label: "Albayaan College", icon: "book-open", color: colors.primary, val: `${activeStudents} students` },
              { label: "Royal Homes", icon: "home", color: colors.accent, val: `${availableProps} listings` },
              { label: "AAMA Service", icon: "layers", color: "#8B5CF6", val: `${activeProjects} active` },
              { label: "Personal", icon: "user", color: "#EC4899", val: "On track" },
            ].map(item => (
              <GlassCard key={item.label} style={styles.snapshotCard} padding={14}>
                <View style={[styles.snapIcon, { backgroundColor: item.color + "22" }]}>
                  <Feather name={item.icon as any} size={18} color={item.color} />
                </View>
                <Text style={[styles.snapLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
                <Text style={[styles.snapVal, { color: colors.foreground }]}>{item.val}</Text>
              </GlassCard>
            ))}
          </View>
        </View>
      </ScrollView>

      <AddModal
        visible={addVisible}
        title="Add Task"
        fields={[
          { key: "title", label: "Task", placeholder: "What needs to be done?" },
        ]}
        onClose={() => setAddVisible(false)}
        onSubmit={v => {
          if (v.title?.trim()) {
            addTask({ title: v.title.trim(), done: false, category: "home" });
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 18 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  brand: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  date: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
    marginBottom: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  statsRow: {
    flexDirection: "row",
    marginBottom: 16,
  },
  scoreCard: { marginBottom: 18 },
  scoreHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  scoreLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  scoreValue: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginTop: 2,
  },
  percentBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  percentText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  goalRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 12,
  },
  goalTitle: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  goalVal: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    minWidth: 40,
    textAlign: "right",
  },
  emptyWrap: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  snapshotGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  snapshotCard: {
    width: "47%",
    gap: 6,
  },
  snapIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  snapLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.3,
  },
  snapVal: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
