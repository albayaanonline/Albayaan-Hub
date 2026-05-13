import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useSettings } from "@/context/SettingsContext";
import { useApp, Student, AttendanceRecord } from "@/context/AppContext";

const GREEN = "#22C55E";
const RED = "#EF4444";

const SUBJECT_COLOR: Record<string, string> = {
  English: "#3B82F6",
  Arabic: "#F59E0B",
  "Qur'an": "#22C55E",
  Coding: "#8B5CF6",
  Grammar: "#EC4899",
};

interface SessionState {
  [studentId: string]: { present: boolean; note: string };
}

function prevDay(dateStr: string): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() - 1);
  return d.toISOString().split("T")[0];
}

function nextDay(dateStr: string): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

interface AttendanceModalProps {
  visible: boolean;
  onClose: () => void;
}

export function AttendanceModal({ visible, onClose }: AttendanceModalProps) {
  const colors = useColors();
  const { t } = useSettings();
  const { students, attendance, markAttendance, getStudentAttendance } = useApp();

  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [session, setSession] = useState<SessionState>({});
  const [saved, setSaved] = useState(false);

  const activeStudents = useMemo(
    () => students.filter(s => s.status === "active" || s.status === "pending"),
    [students]
  );

  // Load existing attendance records for selected date
  useEffect(() => {
    if (!visible) return;
    setSaved(false);
    const existing = attendance.filter(r => r.date === selectedDate);
    const initial: SessionState = {};
    activeStudents.forEach(s => {
      const rec = existing.find(r => r.studentId === s.id);
      initial[s.id] = { present: rec ? rec.present : true, note: rec?.note ?? "" };
    });
    setSession(initial);
  }, [selectedDate, visible, activeStudents, attendance]);

  const toggle = useCallback((studentId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSession(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], present: !prev[studentId]?.present },
    }));
    setSaved(false);
  }, []);

  const markAll = useCallback((present: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSession(prev => {
      const next = { ...prev };
      activeStudents.forEach(s => {
        next[s.id] = { ...next[s.id], present };
      });
      return next;
    });
    setSaved(false);
  }, [activeStudents]);

  const handleSave = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const records = activeStudents.map(s => ({
      studentId: s.id,
      present: session[s.id]?.present ?? true,
      note: session[s.id]?.note ?? "",
    }));
    markAttendance(records, selectedDate);
    setSaved(true);
  }, [activeStudents, session, selectedDate, markAttendance]);

  const presentCount = activeStudents.filter(s => session[s.id]?.present).length;
  const absentCount = activeStudents.length - presentCount;
  const isToday = selectedDate === today;
  const isFuture = selectedDate > today;

  return (
    <Modal visible={visible} transparent={false} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <Pressable onPress={onClose} style={[styles.backBtn, { backgroundColor: colors.muted }]} hitSlop={8}>
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </Pressable>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t.attendance}</Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
              {activeStudents.length} {t.students}
            </Text>
          </View>
          <Pressable
            onPress={handleSave}
            style={[
              styles.saveBtn,
              { backgroundColor: saved ? GREEN + "22" : GREEN },
            ]}
          >
            <Feather name={saved ? "check" : "save"} size={16} color={saved ? GREEN : "#fff"} />
            <Text style={[styles.saveBtnText, { color: saved ? GREEN : "#fff" }]}>
              {saved ? t.saved ?? "Saved" : t.save}
            </Text>
          </Pressable>
        </View>

        {/* Date Navigator */}
        <View style={[styles.dateNav, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <Pressable
            onPress={() => { setSelectedDate(prevDay(selectedDate)); setSaved(false); }}
            style={[styles.dateArrow, { backgroundColor: colors.muted }]}
            hitSlop={8}
          >
            <Feather name="chevron-left" size={20} color={colors.foreground} />
          </Pressable>
          <View style={{ alignItems: "center", flex: 1 }}>
            <Text style={[styles.dateText, { color: colors.foreground }]}>{formatDate(selectedDate)}</Text>
            {isToday && (
              <View style={[styles.todayBadge, { backgroundColor: GREEN + "22" }]}>
                <Text style={[styles.todayText, { color: GREEN }]}>Today</Text>
              </View>
            )}
          </View>
          <Pressable
            onPress={() => { if (!isFuture) { setSelectedDate(nextDay(selectedDate)); setSaved(false); } }}
            style={[styles.dateArrow, { backgroundColor: isFuture ? colors.muted + "44" : colors.muted }]}
            hitSlop={8}
            disabled={isFuture}
          >
            <Feather name="chevron-right" size={20} color={isFuture ? colors.mutedForeground + "66" : colors.foreground} />
          </Pressable>
        </View>

        {/* Summary Bar */}
        <View style={[styles.summaryBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <View style={styles.summaryItem}>
            <View style={[styles.summaryDot, { backgroundColor: GREEN }]} />
            <Text style={[styles.summaryNum, { color: GREEN }]}>{presentCount}</Text>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>{t.present ?? "Present"}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <View style={[styles.summaryDot, { backgroundColor: RED }]} />
            <Text style={[styles.summaryNum, { color: RED }]}>{absentCount}</Text>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>{t.absent ?? "Absent"}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Pressable style={styles.summaryAction} onPress={() => markAll(true)}>
            <Feather name="check-circle" size={14} color={GREEN} />
            <Text style={[styles.summaryActionText, { color: GREEN }]}>{t.allPresent ?? "All Present"}</Text>
          </Pressable>
          <Pressable style={styles.summaryAction} onPress={() => markAll(false)}>
            <Feather name="x-circle" size={14} color={RED} />
            <Text style={[styles.summaryActionText, { color: RED }]}>{t.allAbsent ?? "All Absent"}</Text>
          </Pressable>
        </View>

        {/* Student List */}
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
          {activeStudents.length === 0 && (
            <View style={styles.empty}>
              <Feather name="users" size={36} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{t.noStudents}</Text>
            </View>
          )}
          {activeStudents.map((student, idx) => {
            const state = session[student.id];
            const isPresent = state?.present ?? true;
            const subColor = SUBJECT_COLOR[student.subject] ?? colors.primary;
            const stats = getStudentAttendance(student.id);

            return (
              <Pressable
                key={student.id}
                onPress={() => toggle(student.id)}
                style={[
                  styles.studentRow,
                  {
                    backgroundColor: colors.card,
                    borderColor: isPresent ? GREEN + "55" : RED + "55",
                    borderLeftColor: isPresent ? GREEN : RED,
                  },
                ]}
              >
                {/* Avatar */}
                <View style={[styles.avatar, { backgroundColor: subColor + "22" }]}>
                  <Text style={[styles.avatarText, { color: subColor }]}>
                    {(student.nickname || student.name).charAt(0).toUpperCase()}
                  </Text>
                </View>

                {/* Info */}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.studentName, { color: colors.foreground }]} numberOfLines={1}>
                    {student.name}
                  </Text>
                  <Text style={[styles.studentMeta, { color: colors.mutedForeground }]}>
                    {student.subject} · {student.teacher}
                  </Text>
                  {stats.total > 0 && (
                    <View style={styles.statRow}>
                      <View style={[styles.miniBar, { backgroundColor: colors.muted }]}>
                        <View
                          style={[
                            styles.miniBarFill,
                            {
                              width: `${stats.percent}%` as any,
                              backgroundColor: stats.percent >= 75 ? GREEN : stats.percent >= 50 ? "#F59E0B" : RED,
                            },
                          ]}
                        />
                      </View>
                      <Text style={[styles.statPct, { color: stats.percent >= 75 ? GREEN : stats.percent >= 50 ? "#F59E0B" : RED }]}>
                        {stats.percent}%
                      </Text>
                    </View>
                  )}
                </View>

                {/* Day/Time */}
                <View style={{ alignItems: "center", marginRight: 8 }}>
                  <Text style={[styles.dayText, { color: colors.mutedForeground }]}>{student.day}</Text>
                  <Text style={[styles.timeText, { color: colors.mutedForeground }]}>{student.time}</Text>
                </View>

                {/* Toggle */}
                <View style={[
                  styles.toggle,
                  {
                    backgroundColor: isPresent ? GREEN + "22" : RED + "22",
                    borderColor: isPresent ? GREEN : RED,
                  },
                ]}>
                  <Feather
                    name={isPresent ? "check" : "x"}
                    size={20}
                    color={isPresent ? GREEN : RED}
                  />
                </View>
              </Pressable>
            );
          })}
          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 18, paddingTop: 60, paddingBottom: 14,
    borderBottomWidth: 1, gap: 12,
  },
  backBtn: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  headerSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  saveBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 9,
  },
  saveBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  dateNav: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 18, paddingVertical: 12,
    borderBottomWidth: 1, gap: 12,
  },
  dateArrow: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  dateText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  todayBadge: { borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2, marginTop: 4 },
  todayText: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  summaryBar: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 18, paddingVertical: 10,
    borderBottomWidth: 1, gap: 12,
  },
  summaryItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  summaryDot: { width: 8, height: 8, borderRadius: 4 },
  summaryNum: { fontSize: 16, fontFamily: "Inter_700Bold" },
  summaryLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  divider: { width: 1, height: 20 },
  summaryAction: { flexDirection: "row", alignItems: "center", gap: 4 },
  summaryActionText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  list: { padding: 16, gap: 10 },
  studentRow: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 14, borderWidth: 1, borderLeftWidth: 4,
    padding: 12, gap: 12,
  },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 18, fontFamily: "Inter_700Bold" },
  studentName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  studentMeta: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  statRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 5 },
  miniBar: { flex: 1, height: 4, borderRadius: 99, overflow: "hidden", maxWidth: 100 },
  miniBarFill: { height: "100%", borderRadius: 99 },
  statPct: { fontSize: 11, fontFamily: "Inter_700Bold", minWidth: 32 },
  dayText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  timeText: { fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 2 },
  toggle: { width: 40, height: 40, borderRadius: 12, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },
});
