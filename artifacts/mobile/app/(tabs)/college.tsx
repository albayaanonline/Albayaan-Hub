import React, { useMemo, useState } from "react";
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
import { useApp, Student } from "@/context/AppContext";
import { GlassCard } from "@/components/GlassCard";
import { StatCard } from "@/components/StatCard";
import { TaskItem } from "@/components/TaskItem";
import { SectionHeader } from "@/components/SectionHeader";
import { StudentCard } from "@/components/StudentCard";
import { StudentFormModal } from "@/components/StudentFormModal";
import { AddModal } from "@/components/AddModal";
import T from "@/constants/i18n";

const GREEN = "#22C55E";

const SUBJECTS = ["All", "English", "Arabic", "Qur'an", "Coding", "Grammar"];
const PAY_FILTERS = ["All", "paid", "unpaid"];
const PAY_FILTER_LABELS: Record<string, string> = {
  All: "All / Dhammaan",
  paid: "Paid / La Bixiyay",
  unpaid: "Unpaid / Aan La Bixin",
};

export default function CollegeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { students, tasks, addStudent, deleteStudent, updateStudent, addTask, toggleTask, deleteTask } = useApp();

  const [addStudentVisible, setAddStudentVisible] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [addTaskVisible, setAddTaskVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [filterTeacher, setFilterTeacher] = useState("All");
  const [filterSubject, setFilterSubject] = useState("All");
  const [filterPayment, setFilterPayment] = useState("All");

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : 0;

  const collegeTasks = tasks.filter(t => t.category === "college");
  const active = students.filter(s => s.status === "active").length;
  const stopped = students.filter(s => s.status === "stopped").length;
  const paid = students.filter(s => s.paymentStatus === "paid").length;
  const unpaid = students.filter(s => s.paymentStatus === "unpaid").length;

  const teachers = useMemo(() => {
    const set = new Set(students.map(s => s.teacher).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [students]);

  const filtered = useMemo(() => students.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      s.name.toLowerCase().includes(q) ||
      s.nickname.toLowerCase().includes(q) ||
      s.phone.includes(q) ||
      s.subject.toLowerCase().includes(q) ||
      s.teacher.toLowerCase().includes(q);
    const matchTeacher = filterTeacher === "All" || s.teacher === filterTeacher;
    const matchSubject = filterSubject === "All" || s.subject === filterSubject;
    const matchPayment = filterPayment === "All" || s.paymentStatus === filterPayment;
    return matchSearch && matchTeacher && matchSubject && matchPayment;
  }), [students, search, filterTeacher, filterSubject, filterPayment]);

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
            <Text style={[styles.title, { color: colors.foreground }]}>{T.collegeTitle}</Text>
            <Text style={[styles.sub, { color: colors.mutedForeground }]}>{T.collegeSub}</Text>
          </View>
        </View>

        {/* Overview Stats */}
        <View style={styles.statsRow}>
          <StatCard icon="users" label={T.totalStudents} value={students.length} color={GREEN} />
          <View style={{ width: 10 }} />
          <StatCard icon="zap" label={T.activeStudents} value={active} color="#3B82F6" />
          <View style={{ width: 10 }} />
          <StatCard icon="x-circle" label={T.stoppedStudents} value={stopped} color="#EF4444" />
        </View>

        {/* Payment Stats */}
        <View style={styles.statsRow}>
          <StatCard icon="check-circle" label="Paid / La Bixiyay" value={paid} color={GREEN} sub={`${students.length ? Math.round((paid / students.length) * 100) : 0}%`} />
          <View style={{ width: 10 }} />
          <StatCard icon="alert-circle" label="Unpaid / Aan La Bixin" value={unpaid} color="#EF4444" sub={`${students.length ? Math.round((unpaid / students.length) * 100) : 0}%`} />
          <View style={{ width: 10 }} />
          <StatCard icon="dollar-sign" label={T.payments} value={`$${students.filter(s => s.paymentStatus === "paid").reduce((sum, s) => sum + Number(s.monthly || s.daily || 0), 0)}`} color={colors.accent} />
        </View>

        {/* Quick Actions */}
        <View style={styles.quickRow}>
          {[
            { icon: "message-circle", label: "WhatsApp\nWorkflow", color: "#25D366" },
            { icon: "phone", label: "Calls /\nXiriirka", color: "#3B82F6" },
            { icon: "calendar", label: `${T.attendance.split(" / ")[0]}\n${T.attendance.split(" / ")[1]}`, color: "#8B5CF6" },
            { icon: "clock", label: `${T.schedule.split(" / ")[0]}\n${T.schedule.split(" / ")[1]}`, color: colors.accent },
          ].map(item => (
            <Pressable
              key={item.label}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
              style={[styles.quickCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.quickIcon, { backgroundColor: item.color + "22" }]}>
                <Feather name={item.icon as any} size={18} color={item.color} />
              </View>
              <Text style={[styles.quickLabel, { color: colors.foreground }]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Daily Teaching Tasks */}
        <View style={{ marginBottom: 20 }}>
          <SectionHeader
            title={T.teachingTasks}
            onAction={() => setAddTaskVisible(true)}
            actionLabel={`+ ${T.add.split(" / ")[0]}`}
          />
          <GlassCard>
            {collegeTasks.length === 0 && (
              <View style={styles.empty}>
                <Feather name="check-square" size={24} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No tasks / Hawlo ma jiraan</Text>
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

        {/* ─── Student Registration System ─── */}
        <View style={[styles.regHeader, { borderColor: GREEN + "44", backgroundColor: GREEN + "0D" }]}>
          <Feather name="users" size={20} color={GREEN} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.regTitle, { color: GREEN }]}>🎓 {T.studentReg}</Text>
            <Text style={[styles.regSub, { color: colors.mutedForeground }]}>{T.studentRegSub}</Text>
          </View>
          <Pressable
            style={[styles.addStudentBtn, { backgroundColor: GREEN }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setAddStudentVisible(true);
            }}
          >
            <Feather name="user-plus" size={14} color="#fff" />
            <Text style={styles.addStudentBtnText}>{T.addStudent.split(" / ")[0]}</Text>
          </Pressable>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder={T.searchStudent}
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

        {/* Filter Row */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
          <View style={{ flexDirection: "row", gap: 8, paddingRight: 18 }}>
            {/* Teacher filter */}
            {teachers.map(t => (
              <Pressable
                key={`t-${t}`}
                onPress={() => setFilterTeacher(t)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: filterTeacher === t ? GREEN + "22" : colors.card,
                    borderColor: filterTeacher === t ? GREEN : colors.border,
                  },
                ]}
              >
                <Feather name="user" size={11} color={filterTeacher === t ? GREEN : colors.mutedForeground} />
                <Text style={[styles.filterChipText, { color: filterTeacher === t ? GREEN : colors.mutedForeground }]}>
                  {t === "All" ? "All Teachers / Macallimiin" : t}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
          <View style={{ flexDirection: "row", gap: 8, paddingRight: 18 }}>
            {/* Subject filter */}
            {SUBJECTS.map(s => (
              <Pressable
                key={`s-${s}`}
                onPress={() => setFilterSubject(s)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: filterSubject === s ? "#8B5CF6" + "22" : colors.card,
                    borderColor: filterSubject === s ? "#8B5CF6" : colors.border,
                  },
                ]}
              >
                <Feather name="book" size={11} color={filterSubject === s ? "#8B5CF6" : colors.mutedForeground} />
                <Text style={[styles.filterChipText, { color: filterSubject === s ? "#8B5CF6" : colors.mutedForeground }]}>
                  {s === "All" ? "All Subjects / Maadooyiin" : s}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 18 }}>
          <View style={{ flexDirection: "row", gap: 8, paddingRight: 18 }}>
            {/* Payment filter */}
            {PAY_FILTERS.map(p => {
              const col = p === "paid" ? GREEN : p === "unpaid" ? "#EF4444" : colors.mutedForeground;
              const active = filterPayment === p;
              return (
                <Pressable
                  key={`p-${p}`}
                  onPress={() => setFilterPayment(p)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? col + "22" : colors.card,
                      borderColor: active ? col : colors.border,
                    },
                  ]}
                >
                  <Feather name="credit-card" size={11} color={active ? col : colors.mutedForeground} />
                  <Text style={[styles.filterChipText, { color: active ? col : colors.mutedForeground }]}>
                    {PAY_FILTER_LABELS[p]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {/* Results count */}
        <View style={styles.resultRow}>
          <Text style={[styles.resultText, { color: colors.mutedForeground }]}>
            {filtered.length} {filtered.length === 1 ? "student" : "students"} / ardayda
          </Text>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setAddStudentVisible(true);
            }}
            style={[styles.addBtnSmall, { backgroundColor: GREEN + "22", borderColor: GREEN + "44" }]}
          >
            <Feather name="plus" size={14} color={GREEN} />
            <Text style={[styles.addBtnSmallText, { color: GREEN }]}>{T.addStudent}</Text>
          </Pressable>
        </View>

        {/* Student List */}
        <View style={{ gap: 12 }}>
          {filtered.length === 0 && (
            <GlassCard>
              <View style={styles.empty}>
                <Feather name="users" size={32} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{T.noStudents}</Text>
              </View>
            </GlassCard>
          )}
          {filtered.map(s => (
            <StudentCard
              key={s.id}
              student={s}
              onEdit={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setEditStudent(s);
              }}
              onDelete={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                deleteStudent(s.id);
              }}
            />
          ))}
        </View>
      </ScrollView>

      {/* Add Student Modal */}
      <StudentFormModal
        visible={addStudentVisible}
        onClose={() => setAddStudentVisible(false)}
        onSubmit={s => addStudent(s)}
        title="Add Student / Kudar Arday"
      />

      {/* Edit Student Modal */}
      <StudentFormModal
        visible={!!editStudent}
        initial={editStudent ?? undefined}
        onClose={() => setEditStudent(null)}
        onSubmit={s => {
          if (editStudent) {
            updateStudent(editStudent.id, s);
            setEditStudent(null);
          }
        }}
        title="Edit Student / Wax Ka Bedel Arday"
      />

      {/* Add Task Modal */}
      <AddModal
        visible={addTaskVisible}
        title="Add Task / Kudar Hawsho"
        fields={[{ key: "title", label: "Task / Hawsha", placeholder: "e.g. Teach Tajweed / Baaris Tajwiid" }]}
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
  pageHeader: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 18 },
  iconBig: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  sub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  statsRow: { flexDirection: "row", marginBottom: 12 },
  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 18 },
  quickCard: { width: "47%", borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  quickIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  quickLabel: { fontSize: 13, fontFamily: "Inter_500Medium", lineHeight: 18 },
  empty: { alignItems: "center", paddingVertical: 24, gap: 8 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },

  regHeader: {
    flexDirection: "row", alignItems: "center", gap: 12,
    borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16,
  },
  regTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  regSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  addStudentBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
  },
  addStudentBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#fff" },

  searchBox: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 12, borderWidth: 1,
    paddingHorizontal: 14, paddingVertical: 10,
    gap: 10, marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },

  filterChip: {
    flexDirection: "row", alignItems: "center", gap: 5,
    borderRadius: 99, borderWidth: 1,
    paddingHorizontal: 12, paddingVertical: 7,
  },
  filterChipText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },

  resultRow: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 12,
  },
  resultText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  addBtnSmall: {
    flexDirection: "row", alignItems: "center", gap: 6,
    borderRadius: 99, borderWidth: 1,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  addBtnSmallText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
