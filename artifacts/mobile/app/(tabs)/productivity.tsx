import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Platform,
  Switch,
  Animated,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useSettings } from "@/context/SettingsContext";
import { useApp, Reminder, SmartGoal, PlanItem } from "@/context/AppContext";
import { GlassCard } from "@/components/GlassCard";
import { ProgressBar } from "@/components/ProgressBar";
import { SectionHeader } from "@/components/SectionHeader";
import { ReminderModal } from "@/components/ReminderModal";
import { SmartGoalModal } from "@/components/SmartGoalModal";

type Tab = "reminders" | "goals" | "planning";

const PRIORITY_COLOR = { high: "#EF4444", medium: "#F59E0B", low: "#22C55E" };
const PERIOD_COLOR = { daily: "#22C55E", weekly: "#3B82F6", monthly: "#F59E0B" };
const PERIOD_ICON = { daily: "sun", weekly: "calendar", monthly: "bar-chart-2" };
const CAT_COLOR: Record<string, string> = {
  college: "#22C55E", royalhomes: "#F59E0B", aama: "#8B5CF6", personal: "#EC4899", general: "#3B82F6",
};
const PLAN_SECTIONS: Array<{ key: PlanItem["section"]; label: string; icon: string; color: string }> = [
  { key: "today", label: "Today", icon: "sun", color: "#22C55E" },
  { key: "tomorrow", label: "Tomorrow", icon: "sunset", color: "#F59E0B" },
  { key: "week", label: "This Week", icon: "calendar", color: "#3B82F6" },
  { key: "month", label: "This Month", icon: "bar-chart-2", color: "#8B5CF6" },
];

export default function ProductivityScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useSettings();
  const {
    reminders, smartGoals, planItems,
    deleteReminder, snoozeReminder, completeReminder, updateReminder,
    deleteSmartGoal, updateSmartGoal,
    addPlanItem, togglePlanItem, deletePlanItem,
  } = useApp();

  const [activeTab, setActiveTab] = useState<Tab>("reminders");
  const [reminderModal, setReminderModal] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [goalModal, setGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SmartGoal | null>(null);
  const [planSection, setPlanSection] = useState<PlanItem["section"]>("today");
  const [newPlanTitle, setNewPlanTitle] = useState("");
  const [newPlanPriority, setNewPlanPriority] = useState<PlanItem["priority"]>("medium");
  const [snoozeMenuId, setSnoozeMenuId] = useState<string | null>(null);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : 0;

  const activeReminders = reminders.filter(r => r.enabled && !r.completed).sort((a, b) => a.time.localeCompare(b.time));
  const completedReminders = reminders.filter(r => r.completed);

  const dailyGoals = smartGoals.filter(g => g.period === "daily" && !g.completed);
  const weeklyGoals = smartGoals.filter(g => g.period === "weekly" && !g.completed);
  const monthlyGoals = smartGoals.filter(g => g.period === "monthly" && !g.completed);
  const completedGoals = smartGoals.filter(g => g.completed);

  const planFiltered = planItems.filter(p => p.section === planSection);
  const planDone = planFiltered.filter(p => p.done).length;

  const handleAddPlanItem = () => {
    if (!newPlanTitle.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addPlanItem({ title: newPlanTitle.trim(), note: "", section: planSection, done: false, deadline: "", priority: newPlanPriority });
    setNewPlanTitle("");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: topInset + 16, paddingBottom: bottomInset + 100 }]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>Productivity</Text>
            <Text style={[styles.screenSub, { color: colors.mutedForeground }]}>Reminders · Goals · Planning</Text>
          </View>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              if (activeTab === "reminders") { setEditingReminder(null); setReminderModal(true); }
              else if (activeTab === "goals") { setEditingGoal(null); setGoalModal(true); }
            }}
            style={[styles.addBtn, { backgroundColor: "#22C55E" }]}
          >
            <Feather name="plus" size={20} color="#fff" />
          </Pressable>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          {[
            { label: "Reminders", value: activeReminders.length, color: "#8B5CF6", icon: "bell" },
            { label: "Goals", value: smartGoals.filter(g => !g.completed).length, color: "#22C55E", icon: "target" },
            { label: "Tasks Done", value: planItems.filter(p => p.done).length, color: "#F59E0B", icon: "check-circle" },
          ].map(s => (
            <GlassCard key={s.label} style={styles.statCard} padding={14}>
              <View style={[styles.statIcon, { backgroundColor: s.color + "22" }]}>
                <Feather name={s.icon as any} size={16} color={s.color} />
              </View>
              <Text style={[styles.statVal, { color: colors.foreground }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
            </GlassCard>
          ))}
        </View>

        {/* Tab Bar */}
        <View style={[styles.tabBar, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          {([
            { key: "reminders", label: "Reminders", icon: "bell" },
            { key: "goals", label: "Goals", icon: "target" },
            { key: "planning", label: "Planning", icon: "layout" },
          ] as const).map(tab => (
            <Pressable
              key={tab.key}
              onPress={() => { Haptics.selectionAsync(); setActiveTab(tab.key); }}
              style={[
                styles.tabBtn,
                activeTab === tab.key && { backgroundColor: colors.card, borderRadius: 10 },
              ]}
            >
              <Feather
                name={tab.icon as any}
                size={14}
                color={activeTab === tab.key ? "#22C55E" : colors.mutedForeground}
              />
              <Text style={[
                styles.tabText,
                { color: activeTab === tab.key ? "#22C55E" : colors.mutedForeground },
                activeTab === tab.key && { fontFamily: "Inter_600SemiBold" },
              ]}>
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* ─── REMINDERS TAB ─── */}
        {activeTab === "reminders" && (
          <View>
            <SectionHeader
              title={`Upcoming · ${activeReminders.length}`}
              onAction={() => { setEditingReminder(null); setReminderModal(true); }}
              actionLabel="+ Add"
            />
            {activeReminders.length === 0 && (
              <GlassCard>
                <View style={styles.empty}>
                  <Feather name="bell-off" size={32} color={colors.mutedForeground} />
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No active reminders</Text>
                  <Pressable onPress={() => { setEditingReminder(null); setReminderModal(true); }} style={[styles.emptyBtn, { backgroundColor: "#22C55E22" }]}>
                    <Text style={{ color: "#22C55E", fontFamily: "Inter_600SemiBold", fontSize: 13 }}>Set a Reminder</Text>
                  </Pressable>
                </View>
              </GlassCard>
            )}
            {activeReminders.map(r => (
              <ReminderCard
                key={r.id}
                reminder={r}
                colors={colors}
                snoozeMenuId={snoozeMenuId}
                onEdit={() => { setEditingReminder(r); setReminderModal(true); }}
                onComplete={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); completeReminder(r.id); }}
                onDelete={() => deleteReminder(r.id)}
                onSnoozeToggle={() => setSnoozeMenuId(snoozeMenuId === r.id ? null : r.id)}
                onSnooze={(min) => { snoozeReminder(r.id, min); setSnoozeMenuId(null); }}
                onToggleEnabled={() => updateReminder(r.id, { enabled: !r.enabled })}
              />
            ))}

            {completedReminders.length > 0 && (
              <>
                <SectionHeader title={`Completed · ${completedReminders.length}`} />
                {completedReminders.map(r => (
                  <GlassCard key={r.id} style={styles.completedCard}>
                    <View style={styles.completedRow}>
                      <Feather name="check-circle" size={14} color="#22C55E" />
                      <Text style={[styles.completedText, { color: colors.mutedForeground }]}>{r.title}</Text>
                      <Pressable onPress={() => deleteReminder(r.id)} hitSlop={8}>
                        <Feather name="x" size={14} color={colors.mutedForeground} />
                      </Pressable>
                    </View>
                  </GlassCard>
                ))}
              </>
            )}
          </View>
        )}

        {/* ─── GOALS TAB ─── */}
        {activeTab === "goals" && (
          <View>
            {/* Daily */}
            <SectionHeader
              title={`Daily Goals · ${dailyGoals.length}`}
              onAction={() => { setEditingGoal(null); setGoalModal(true); }}
              actionLabel="+ Add"
            />
            {dailyGoals.length === 0 && (
              <GlassCard><View style={styles.empty}><Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No daily goals yet</Text></View></GlassCard>
            )}
            {dailyGoals.map(g => (
              <GoalCard key={g.id} goal={g} colors={colors}
                onEdit={() => { setEditingGoal(g); setGoalModal(true); }}
                onDelete={() => deleteSmartGoal(g.id)}
                onProgress={(v) => updateSmartGoal(g.id, { progress: Math.min(g.target, Math.max(0, g.progress + v)) })}
                onComplete={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); updateSmartGoal(g.id, { completed: true }); }}
              />
            ))}

            {/* Weekly */}
            <SectionHeader title={`Weekly Goals · ${weeklyGoals.length}`} />
            {weeklyGoals.length === 0 && (
              <GlassCard><View style={styles.empty}><Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No weekly goals yet</Text></View></GlassCard>
            )}
            {weeklyGoals.map(g => (
              <GoalCard key={g.id} goal={g} colors={colors}
                onEdit={() => { setEditingGoal(g); setGoalModal(true); }}
                onDelete={() => deleteSmartGoal(g.id)}
                onProgress={(v) => updateSmartGoal(g.id, { progress: Math.min(g.target, Math.max(0, g.progress + v)) })}
                onComplete={() => updateSmartGoal(g.id, { completed: true })}
              />
            ))}

            {/* Monthly */}
            <SectionHeader title={`Monthly Goals · ${monthlyGoals.length}`} />
            {monthlyGoals.length === 0 && (
              <GlassCard><View style={styles.empty}><Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No monthly goals yet</Text></View></GlassCard>
            )}
            {monthlyGoals.map(g => (
              <GoalCard key={g.id} goal={g} colors={colors}
                onEdit={() => { setEditingGoal(g); setGoalModal(true); }}
                onDelete={() => deleteSmartGoal(g.id)}
                onProgress={(v) => updateSmartGoal(g.id, { progress: Math.min(g.target, Math.max(0, g.progress + v)) })}
                onComplete={() => updateSmartGoal(g.id, { completed: true })}
              />
            ))}

            {/* Completed Goals */}
            {completedGoals.length > 0 && (
              <>
                <SectionHeader title={`Achieved · ${completedGoals.length} 🏆`} />
                {completedGoals.map(g => (
                  <GlassCard key={g.id} style={styles.completedCard}>
                    <View style={styles.completedRow}>
                      <Feather name="award" size={14} color="#F59E0B" />
                      <Text style={[styles.completedText, { color: colors.mutedForeground, flex: 1 }]}>{g.title}</Text>
                      <Text style={{ color: "#22C55E", fontSize: 11, fontFamily: "Inter_600SemiBold" }}>{g.target} {g.unit}</Text>
                      <Pressable onPress={() => deleteSmartGoal(g.id)} hitSlop={8}>
                        <Feather name="x" size={14} color={colors.mutedForeground} />
                      </Pressable>
                    </View>
                  </GlassCard>
                ))}
              </>
            )}
          </View>
        )}

        {/* ─── PLANNING TAB ─── */}
        {activeTab === "planning" && (
          <View>
            {/* Section Picker */}
            <View style={styles.planTabs}>
              {PLAN_SECTIONS.map(s => (
                <Pressable
                  key={s.key}
                  onPress={() => { Haptics.selectionAsync(); setPlanSection(s.key); }}
                  style={[
                    styles.planTab,
                    { borderColor: colors.border, backgroundColor: colors.muted },
                    planSection === s.key && { backgroundColor: s.color + "22", borderColor: s.color },
                  ]}
                >
                  <Feather name={s.icon as any} size={12} color={planSection === s.key ? s.color : colors.mutedForeground} />
                  <Text style={[styles.planTabText, { color: planSection === s.key ? s.color : colors.mutedForeground }]}>
                    {s.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Progress summary */}
            {planFiltered.length > 0 && (
              <GlassCard style={{ marginBottom: 12 }}>
                <View style={styles.planProgress}>
                  <Text style={[styles.planProgressText, { color: colors.foreground }]}>
                    {planDone}/{planFiltered.length} Done
                  </Text>
                  <Text style={[styles.planProgressPct, { color: "#22C55E" }]}>
                    {Math.round((planDone / planFiltered.length) * 100)}%
                  </Text>
                </View>
                <ProgressBar progress={planFiltered.length > 0 ? planDone / planFiltered.length : 0} height={6} />
              </GlassCard>
            )}

            {/* Add Item Input */}
            <GlassCard style={{ marginBottom: 12 }}>
              <Text style={[styles.label, { color: colors.mutedForeground, marginTop: 0, marginBottom: 10 }]}>
                Add to {PLAN_SECTIONS.find(s => s.key === planSection)?.label}
              </Text>
              <View style={styles.planInputRow}>
                <TextInput
                  style={[styles.planInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                  value={newPlanTitle}
                  onChangeText={setNewPlanTitle}
                  placeholder="What needs to be done?"
                  placeholderTextColor={colors.mutedForeground}
                  onSubmitEditing={handleAddPlanItem}
                  returnKeyType="done"
                />
                <Pressable
                  onPress={handleAddPlanItem}
                  style={[styles.planAddBtn, { backgroundColor: "#22C55E" }]}
                >
                  <Feather name="plus" size={18} color="#fff" />
                </Pressable>
              </View>
              {/* Priority chips */}
              <View style={[styles.chips, { marginTop: 10 }]}>
                {(["high", "medium", "low"] as const).map(p => (
                  <Pressable
                    key={p}
                    onPress={() => setNewPlanPriority(p)}
                    style={[
                      styles.miniChip,
                      { borderColor: colors.border, backgroundColor: colors.background },
                      newPlanPriority === p && { backgroundColor: PRIORITY_COLOR[p] + "22", borderColor: PRIORITY_COLOR[p] },
                    ]}
                  >
                    <View style={[styles.dot, { backgroundColor: PRIORITY_COLOR[p] }]} />
                    <Text style={{ fontSize: 11, color: newPlanPriority === p ? PRIORITY_COLOR[p] : colors.mutedForeground, fontFamily: "Inter_500Medium" }}>
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </GlassCard>

            {/* Plan Items */}
            {planFiltered.length === 0 && (
              <GlassCard>
                <View style={styles.empty}>
                  <Feather name="layout" size={28} color={colors.mutedForeground} />
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                    Nothing planned for {PLAN_SECTIONS.find(s => s.key === planSection)?.label.toLowerCase()} yet
                  </Text>
                </View>
              </GlassCard>
            )}
            {planFiltered.map(item => (
              <PlanItemCard
                key={item.id}
                item={item}
                colors={colors}
                onToggle={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); togglePlanItem(item.id); }}
                onDelete={() => deletePlanItem(item.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <ReminderModal
        visible={reminderModal}
        editing={editingReminder}
        onClose={() => { setReminderModal(false); setEditingReminder(null); }}
      />
      <SmartGoalModal
        visible={goalModal}
        editing={editingGoal}
        onClose={() => { setGoalModal(false); setEditingGoal(null); }}
      />
    </View>
  );
}

/* ─── Sub-components ─── */

function ReminderCard({
  reminder: r, colors, snoozeMenuId,
  onEdit, onComplete, onDelete, onSnoozeToggle, onSnooze, onToggleEnabled,
}: {
  reminder: Reminder; colors: any; snoozeMenuId: string | null;
  onEdit(): void; onComplete(): void; onDelete(): void;
  onSnoozeToggle(): void; onSnooze(min: number): void; onToggleEnabled(): void;
}) {
  const pColor = PRIORITY_COLOR[r.priority];
  const repeatLabel = r.repeatType === "none" ? "Once" : r.repeatType.charAt(0).toUpperCase() + r.repeatType.slice(1);

  return (
    <GlassCard style={[styles.reminderCard, !r.enabled ? { opacity: 0.55 } : undefined]}>
      {/* Priority strip */}
      <View style={[styles.strip, { backgroundColor: pColor }]} />
      <View style={styles.reminderInner}>
        <View style={styles.reminderTop}>
          <View style={[styles.bellIcon, { backgroundColor: pColor + "22" }]}>
            <Feather name="bell" size={16} color={pColor} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.reminderTitle, { color: colors.foreground }]} numberOfLines={1}>{r.title}</Text>
            <View style={styles.reminderMeta}>
              <Feather name="clock" size={10} color={colors.mutedForeground} />
              <Text style={[styles.reminderMetaText, { color: colors.mutedForeground }]}>{r.time}</Text>
              <Text style={[styles.reminderMetaText, { color: colors.mutedForeground }]}>·</Text>
              <Text style={[styles.reminderMetaText, { color: pColor }]}>{r.priority.toUpperCase()}</Text>
              <Text style={[styles.reminderMetaText, { color: colors.mutedForeground }]}>·</Text>
              <Text style={[styles.reminderMetaText, { color: colors.mutedForeground }]}>{repeatLabel}</Text>
            </View>
          </View>
          <Switch
            value={r.enabled}
            onValueChange={onToggleEnabled}
            trackColor={{ false: colors.muted, true: "#22C55E44" }}
            thumbColor={r.enabled ? "#22C55E" : colors.mutedForeground}
            style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
          />
        </View>

        <View style={[styles.catTag, { backgroundColor: colors.muted }]}>
          <Text style={[styles.catTagText, { color: colors.mutedForeground }]}>{r.category}</Text>
        </View>

        {/* Actions */}
        <View style={styles.reminderActions}>
          <Pressable onPress={onComplete} style={[styles.actionBtn, { backgroundColor: "#22C55E22" }]}>
            <Feather name="check" size={13} color="#22C55E" />
            <Text style={[styles.actionText, { color: "#22C55E" }]}>Done</Text>
          </Pressable>
          <Pressable onPress={onSnoozeToggle} style={[styles.actionBtn, { backgroundColor: "#F59E0B22" }]}>
            <Feather name="clock" size={13} color="#F59E0B" />
            <Text style={[styles.actionText, { color: "#F59E0B" }]}>Snooze</Text>
          </Pressable>
          <Pressable onPress={onEdit} style={[styles.actionBtn, { backgroundColor: colors.muted }]}>
            <Feather name="edit-2" size={13} color={colors.mutedForeground} />
          </Pressable>
          <Pressable onPress={onDelete} style={[styles.actionBtn, { backgroundColor: "#EF444422" }]}>
            <Feather name="trash-2" size={13} color="#EF4444" />
          </Pressable>
        </View>

        {/* Snooze menu */}
        {snoozeMenuId === r.id && (
          <View style={[styles.snoozeMenu, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Text style={[styles.snoozeTitle, { color: colors.mutedForeground }]}>Snooze for:</Text>
            {[
              { label: "5 min", min: 5 },
              { label: "15 min", min: 15 },
              { label: "30 min", min: 30 },
              { label: "1 hour", min: 60 },
            ].map(s => (
              <Pressable key={s.min} onPress={() => onSnooze(s.min)} style={[styles.snoozeBtn, { borderColor: colors.border }]}>
                <Text style={[styles.snoozeBtnText, { color: "#F59E0B" }]}>{s.label}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </GlassCard>
  );
}

function GoalCard({
  goal: g, colors, onEdit, onDelete, onProgress, onComplete,
}: {
  goal: SmartGoal; colors: any;
  onEdit(): void; onDelete(): void; onProgress(delta: number): void; onComplete(): void;
}) {
  const pct = g.target > 0 ? Math.min(1, g.progress / g.target) : 0;
  const periodColor = PERIOD_COLOR[g.period];
  const catColor = CAT_COLOR[g.category] ?? "#3B82F6";
  const pColor = PRIORITY_COLOR[g.priority];

  return (
    <GlassCard style={styles.goalCard}>
      <View style={styles.goalTop}>
        <View style={[styles.goalPeriodBadge, { backgroundColor: periodColor + "22" }]}>
          <Feather name={PERIOD_ICON[g.period] as any} size={12} color={periodColor} />
          <Text style={[styles.goalPeriodText, { color: periodColor }]}>{g.period}</Text>
        </View>
        <View style={[styles.dot, { backgroundColor: pColor }]} />
        <Text style={[styles.goalCatText, { color: catColor, flex: 1 }]}>{g.category}</Text>
        <Pressable onPress={onEdit} hitSlop={8} style={{ padding: 4 }}>
          <Feather name="edit-2" size={14} color={colors.mutedForeground} />
        </Pressable>
        <Pressable onPress={onDelete} hitSlop={8} style={{ padding: 4 }}>
          <Feather name="trash-2" size={14} color="#EF444466" />
        </Pressable>
      </View>

      <Text style={[styles.goalTitle, { color: colors.foreground }]}>{g.title}</Text>
      {g.notes ? <Text style={[styles.goalNotes, { color: colors.mutedForeground }]}>{g.notes}</Text> : null}

      <View style={styles.progressRow}>
        <ProgressBar progress={pct} color={periodColor} height={8} />
        <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>
          {g.progress}/{g.target} {g.unit}
        </Text>
      </View>

      <View style={styles.goalActions}>
        <Pressable
          onPress={() => onProgress(-1)}
          style={[styles.progressBtn, { backgroundColor: colors.muted }]}
          disabled={g.progress <= 0}
        >
          <Feather name="minus" size={14} color={g.progress > 0 ? colors.foreground : colors.mutedForeground} />
        </Pressable>
        <Pressable
          onPress={() => onProgress(1)}
          style={[styles.progressBtn, { backgroundColor: periodColor + "22" }]}
        >
          <Feather name="plus" size={14} color={periodColor} />
          <Text style={[styles.progressBtnText, { color: periodColor }]}>+1 {g.unit}</Text>
        </Pressable>
        <Pressable
          onPress={onComplete}
          style={[styles.progressBtn, { backgroundColor: "#22C55E22" }]}
        >
          <Feather name="check-circle" size={14} color="#22C55E" />
          <Text style={[styles.progressBtnText, { color: "#22C55E" }]}>Done</Text>
        </Pressable>
      </View>
    </GlassCard>
  );
}

function PlanItemCard({
  item, colors, onToggle, onDelete,
}: {
  item: PlanItem; colors: any; onToggle(): void; onDelete(): void;
}) {
  const pColor = PRIORITY_COLOR[item.priority];
  return (
    <Pressable
      onPress={onToggle}
      style={[styles.planItemCard, { backgroundColor: colors.card, borderColor: colors.border }, item.done && { opacity: 0.6 }]}
    >
      <View style={[styles.strip, { backgroundColor: pColor }]} />
      <View style={styles.planItemInner}>
        <Pressable onPress={onToggle} style={[styles.checkbox, { borderColor: item.done ? "#22C55E" : colors.border, backgroundColor: item.done ? "#22C55E" : "transparent" }]}>
          {item.done && <Feather name="check" size={11} color="#fff" />}
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.planItemTitle, { color: colors.foreground, textDecorationLine: item.done ? "line-through" : "none" }]}>
            {item.title}
          </Text>
          {item.note ? <Text style={[styles.planItemNote, { color: colors.mutedForeground }]}>{item.note}</Text> : null}
        </View>
        <Pressable onPress={onDelete} hitSlop={8}>
          <Feather name="x" size={15} color={colors.mutedForeground} />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 18 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  screenTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  screenSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  addBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 18 },
  statCard: { flex: 1, alignItems: "center", gap: 4 },
  statIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  statVal: { fontSize: 20, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 10, fontFamily: "Inter_500Medium" },
  tabBar: { flexDirection: "row", borderRadius: 14, borderWidth: 1, padding: 4, marginBottom: 18, gap: 2 },
  tabBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 10, gap: 6 },
  tabText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  empty: { alignItems: "center", paddingVertical: 24, gap: 10 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  emptyBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  completedCard: { marginBottom: 6 },
  completedRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  completedText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", textDecorationLine: "line-through" },
  // Reminder
  reminderCard: { marginBottom: 10, flexDirection: "row", overflow: "hidden", padding: 0 },
  reminderInner: { flex: 1, padding: 14 },
  reminderTop: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 8 },
  bellIcon: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  reminderTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  reminderMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  reminderMetaText: { fontSize: 11, fontFamily: "Inter_400Regular" },
  catTag: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginBottom: 10 },
  catTagText: { fontSize: 10, fontFamily: "Inter_500Medium" },
  reminderActions: { flexDirection: "row", gap: 8 },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  actionText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  snoozeMenu: { marginTop: 10, borderRadius: 12, borderWidth: 1, padding: 10, flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
  snoozeTitle: { fontSize: 11, fontFamily: "Inter_500Medium" },
  snoozeBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  snoozeBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  strip: { width: 4, alignSelf: "stretch" },
  // Goals
  goalCard: { marginBottom: 10 },
  goalTop: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  goalPeriodBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  goalPeriodText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  goalCatText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  goalTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  goalNotes: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 8, fontStyle: "italic" },
  progressRow: { gap: 6, marginBottom: 12 },
  progressLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  goalActions: { flexDirection: "row", gap: 8 },
  progressBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  progressBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  dot: { width: 6, height: 6, borderRadius: 99 },
  // Planning
  planTabs: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  planTab: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  planTabText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  planProgress: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  planProgressText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  planProgressPct: { fontSize: 16, fontFamily: "Inter_700Bold" },
  planInputRow: { flexDirection: "row", gap: 10 },
  planInput: { flex: 1, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, fontFamily: "Inter_400Regular" },
  planAddBtn: { width: 46, height: 46, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  miniChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  label: { fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 8, marginTop: 16 },
  planItemCard: { flexDirection: "row", borderRadius: 14, borderWidth: 1, overflow: "hidden", marginBottom: 8 },
  planItemInner: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  planItemTitle: { fontSize: 14, fontFamily: "Inter_500Medium" },
  planItemNote: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2, fontStyle: "italic" },
});
