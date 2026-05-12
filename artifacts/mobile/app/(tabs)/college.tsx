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
import { useApp, Student } from "@/context/AppContext";
import { GlassCard } from "@/components/GlassCard";
import { StatCard } from "@/components/StatCard";
import { TaskItem } from "@/components/TaskItem";
import { SectionHeader } from "@/components/SectionHeader";
import { Badge } from "@/components/Badge";
import { AddModal } from "@/components/AddModal";

const GREEN = "#22C55E";

export default function CollegeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { students, tasks, addStudent, deleteStudent, updateStudent, addTask, toggleTask, deleteTask } = useApp();
  const [addStudentVisible, setAddStudentVisible] = useState(false);
  const [addTaskVisible, setAddTaskVisible] = useState(false);

  const active = students.filter(s => s.status === "active").length;
  const unpaid = students.filter(s => s.paymentStatus === "unpaid").length;
  const collegeTasks = tasks.filter(t => t.category === "college");

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : 0;

  const statusColor = (s: Student["status"]) =>
    s === "active" ? GREEN : s === "pending" ? colors.accent : colors.mutedForeground;

  const payColor = (p: Student["paymentStatus"]) =>
    p === "paid" ? GREEN : p === "partial" ? colors.accent : "#EF4444";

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
        <View style={styles.pageHeader}>
          <View style={[styles.iconBig, { backgroundColor: GREEN + "22" }]}>
            <Feather name="book-open" size={22} color={GREEN} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.foreground }]}>Albayaan College</Text>
            <Text style={[styles.sub, { color: colors.mutedForeground }]}>Online education management</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard icon="users" label="Active" value={active} color={GREEN} />
          <View style={{ width: 10 }} />
          <StatCard icon="alert-circle" label="Unpaid" value={unpaid} color="#EF4444" />
          <View style={{ width: 10 }} />
          <StatCard icon="user-plus" label="Total" value={students.length} color={colors.accent} />
        </View>

        {/* Daily Tasks */}
        <View style={{ marginBottom: 18 }}>
          <SectionHeader
            title="Teaching Tasks"
            onAction={() => setAddTaskVisible(true)}
            actionLabel="+ Add"
          />
          <GlassCard>
            {collegeTasks.length === 0 && (
              <View style={styles.empty}>
                <Feather name="check-square" size={24} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No tasks</Text>
              </View>
            )}
            {collegeTasks.map(t => (
              <TaskItem
                key={t.id}
                title={t.title}
                done={t.done}
                onToggle={() => toggleTask(t.id)}
                onDelete={() => deleteTask(t.id)}
                accent={GREEN}
              />
            ))}
          </GlassCard>
        </View>

        {/* WhatsApp & Workflow Cards */}
        <View style={styles.workflowRow}>
          {[
            { icon: "message-circle", label: "WhatsApp\nWorkflow", color: GREEN },
            { icon: "phone", label: "Calls &\nFollow-up", color: colors.accent },
            { icon: "calendar", label: "Attendance\nSystem", color: "#8B5CF6" },
            { icon: "clock", label: "Daily\nSchedule", color: "#EC4899" },
          ].map(item => (
            <Pressable key={item.label} style={[styles.wfCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.wfIcon, { backgroundColor: item.color + "22" }]}>
                <Feather name={item.icon as any} size={18} color={item.color} />
              </View>
              <Text style={[styles.wfLabel, { color: colors.foreground }]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Students */}
        <SectionHeader
          title="Students"
          onAction={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setAddStudentVisible(true);
          }}
          actionLabel="+ Add"
        />
        <View style={{ gap: 10 }}>
          {students.map(s => (
            <GlassCard key={s.id} padding={14}>
              <View style={styles.studentRow}>
                <View style={[styles.studentAvatar, { backgroundColor: GREEN + "22" }]}>
                  <Text style={[styles.studentAvatarText, { color: GREEN }]}>
                    {s.name.charAt(0)}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.studentName, { color: colors.foreground }]}>{s.name}</Text>
                  <Text style={[styles.studentPhone, { color: colors.mutedForeground }]}>{s.phone}</Text>
                </View>
                <View style={{ gap: 4, alignItems: "flex-end" }}>
                  <Badge label={s.status} color={statusColor(s.status)} />
                  <Badge label={s.paymentStatus} color={payColor(s.paymentStatus)} />
                </View>
                <Pressable onPress={() => deleteStudent(s.id)} hitSlop={8} style={{ marginLeft: 8 }}>
                  <Feather name="trash-2" size={14} color={colors.mutedForeground} />
                </Pressable>
              </View>
            </GlassCard>
          ))}
        </View>
      </ScrollView>

      <AddModal
        visible={addStudentVisible}
        title="Add Student"
        fields={[
          { key: "name", label: "Full Name" },
          { key: "phone", label: "Phone Number" },
        ]}
        onClose={() => setAddStudentVisible(false)}
        onSubmit={v => {
          if (v.name?.trim()) {
            addStudent({ name: v.name.trim(), phone: v.phone ?? "", status: "active", paymentStatus: "unpaid" });
          }
        }}
      />
      <AddModal
        visible={addTaskVisible}
        title="Add Teaching Task"
        fields={[{ key: "title", label: "Task", placeholder: "e.g. Teach Tajweed lesson" }]}
        onClose={() => setAddTaskVisible(false)}
        onSubmit={v => {
          if (v.title?.trim()) addTask({ title: v.title.trim(), done: false, category: "college" });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 18 },
  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 18,
  },
  iconBig: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  sub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  statsRow: { flexDirection: "row", marginBottom: 18 },
  empty: { alignItems: "center", paddingVertical: 20, gap: 8 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  workflowRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 18,
  },
  wfCard: {
    width: "47%",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  wfIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  wfLabel: { fontSize: 13, fontFamily: "Inter_500Medium", lineHeight: 18 },
  studentRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  studentAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  studentAvatarText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  studentName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  studentPhone: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});
