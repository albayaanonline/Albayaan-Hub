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
import { useApp, Project } from "@/context/AppContext";
import { GlassCard } from "@/components/GlassCard";
import { StatCard } from "@/components/StatCard";
import { SectionHeader } from "@/components/SectionHeader";
import { Badge } from "@/components/Badge";
import { ProgressBar } from "@/components/ProgressBar";
import { AddModal } from "@/components/AddModal";

const PURPLE = "#8B5CF6";

const PROJECT_TYPE_ICON: Record<Project["type"], string> = {
  logo: "triangle",
  web: "globe",
  video: "film",
  poster: "image",
  social: "instagram",
  other: "layers",
};

export default function AAMAScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { projects, addProject, deleteProject, updateProject } = useApp();
  const [addVisible, setAddVisible] = useState(false);

  const inProgress = projects.filter(p => p.status === "in_progress").length;
  const pending = projects.filter(p => p.status === "pending").length;
  const completed = projects.filter(p => p.status === "completed").length;
  const totalRevenue = projects.filter(p => p.status === "completed").reduce((sum, p) => sum + p.amount, 0);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : 0;

  const statusColor = (s: Project["status"]) =>
    s === "completed" ? "#22C55E" : s === "in_progress" ? PURPLE : s === "review" ? colors.accent : colors.mutedForeground;

  const typeColor = (t: Project["type"]) => {
    const map: Record<Project["type"], string> = {
      logo: "#EC4899",
      web: "#22C55E",
      video: "#F59E0B",
      poster: "#8B5CF6",
      social: "#3B82F6",
      other: "#64748B",
    };
    return map[t];
  };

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
          <View style={[styles.iconBig, { backgroundColor: PURPLE + "22" }]}>
            <Feather name="layers" size={22} color={PURPLE} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.foreground }]}>AAMA Service</Text>
            <Text style={[styles.sub, { color: colors.mutedForeground }]}>Creative agency</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard icon="zap" label="Active" value={inProgress} color={PURPLE} />
          <View style={{ width: 10 }} />
          <StatCard icon="clock" label="Pending" value={pending} color={colors.accent} />
          <View style={{ width: 10 }} />
          <StatCard icon="check-circle" label="Done" value={completed} color="#22C55E" />
        </View>

        {/* Revenue Card */}
        <GlassCard style={{ marginBottom: 18 }}>
          <View style={styles.revenueRow}>
            <View>
              <Text style={[styles.revLabel, { color: colors.mutedForeground }]}>Total Revenue</Text>
              <Text style={[styles.revValue, { color: PURPLE }]}>${totalRevenue.toLocaleString()}</Text>
            </View>
            <View style={[styles.revIcon, { backgroundColor: PURPLE + "22" }]}>
              <Feather name="dollar-sign" size={20} color={PURPLE} />
            </View>
          </View>
          <View style={{ marginTop: 12 }}>
            <ProgressBar progress={completed / Math.max(1, projects.length)} color={PURPLE} />
            <Text style={[styles.revSub, { color: colors.mutedForeground }]}>
              {completed} of {projects.length} projects completed
            </Text>
          </View>
        </GlassCard>

        {/* Service Types */}
        <SectionHeader title="Services" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 18 }}>
          <View style={{ flexDirection: "row", gap: 10, paddingRight: 18 }}>
            {[
              { type: "logo", label: "Logo Design" },
              { type: "web", label: "Web Design" },
              { type: "video", label: "AI Video" },
              { type: "poster", label: "Poster" },
              { type: "social", label: "Social Media" },
            ].map(item => {
              const count = projects.filter(p => p.type === item.type as Project["type"]).length;
              const color = typeColor(item.type as Project["type"]);
              return (
                <View key={item.type} style={[styles.serviceChip, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={[styles.serviceIcon, { backgroundColor: color + "22" }]}>
                    <Feather name={PROJECT_TYPE_ICON[item.type as Project["type"]] as any} size={16} color={color} />
                  </View>
                  <Text style={[styles.serviceLabel, { color: colors.foreground }]}>{item.label}</Text>
                  <Text style={[styles.serviceCount, { color: color }]}>{count}</Text>
                </View>
              );
            })}
          </View>
        </ScrollView>

        {/* Projects */}
        <SectionHeader
          title="Projects"
          onAction={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setAddVisible(true);
          }}
          actionLabel="+ New"
        />
        <View style={{ gap: 10 }}>
          {projects.map(p => (
            <GlassCard key={p.id} padding={14}>
              <View style={styles.projectRow}>
                <View style={[styles.projIcon, { backgroundColor: typeColor(p.type) + "22" }]}>
                  <Feather name={PROJECT_TYPE_ICON[p.type] as any} size={18} color={typeColor(p.type)} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.projTitle, { color: colors.foreground }]}>{p.title}</Text>
                  <Text style={[styles.projClient, { color: colors.mutedForeground }]}>{p.client}</Text>
                  <Text style={[styles.projAmount, { color: PURPLE }]}>${p.amount.toLocaleString()}</Text>
                </View>
                <View style={{ gap: 6, alignItems: "flex-end" }}>
                  <Badge label={p.status.replace("_", " ")} color={statusColor(p.status)} />
                  <Badge label={p.type} color={typeColor(p.type)} />
                </View>
                <Pressable onPress={() => deleteProject(p.id)} hitSlop={8} style={{ marginLeft: 8 }}>
                  <Feather name="trash-2" size={14} color={colors.mutedForeground} />
                </Pressable>
              </View>
            </GlassCard>
          ))}
          {projects.length === 0 && (
            <GlassCard>
              <View style={styles.empty}>
                <Feather name="layers" size={28} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No projects yet</Text>
              </View>
            </GlassCard>
          )}
        </View>
      </ScrollView>

      <AddModal
        visible={addVisible}
        title="New Project"
        fields={[
          { key: "title", label: "Project Title" },
          { key: "client", label: "Client Name" },
          { key: "amount", label: "Amount ($)", numeric: true },
          { key: "dueDate", label: "Due Date (YYYY-MM-DD)" },
        ]}
        onClose={() => setAddVisible(false)}
        onSubmit={v => {
          if (v.title?.trim()) {
            addProject({
              title: v.title.trim(),
              client: v.client ?? "Unknown",
              type: "other",
              status: "pending",
              amount: Number(v.amount) || 0,
              dueDate: v.dueDate ?? "",
            });
          }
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
  statsRow: { flexDirection: "row", marginBottom: 18 },
  revenueRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  revLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  revValue: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -1 },
  revIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  revSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 6 },
  serviceChip: { borderRadius: 14, borderWidth: 1, padding: 14, alignItems: "center", gap: 6, minWidth: 90 },
  serviceIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  serviceLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
  serviceCount: { fontSize: 16, fontFamily: "Inter_700Bold" },
  projectRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  projIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  projTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  projClient: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  projAmount: { fontSize: 13, fontFamily: "Inter_700Bold", marginTop: 4 },
  empty: { alignItems: "center", paddingVertical: 24, gap: 8 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
