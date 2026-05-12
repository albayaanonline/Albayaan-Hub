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
import { useApp, Property, Lead } from "@/context/AppContext";
import { GlassCard } from "@/components/GlassCard";
import { StatCard } from "@/components/StatCard";
import { SectionHeader } from "@/components/SectionHeader";
import { Badge } from "@/components/Badge";
import { AddModal } from "@/components/AddModal";

const GOLD = "#F59E0B";

export default function RoyalHomesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { properties, leads, addProperty, deleteProperty, updateProperty, addLead, deleteLead, updateLead } = useApp();
  const [addPropVisible, setAddPropVisible] = useState(false);
  const [addLeadVisible, setAddLeadVisible] = useState(false);

  const available = properties.filter(p => p.status === "available").length;
  const sold = properties.filter(p => p.status === "sold").length;
  const newLeads = leads.filter(l => l.status === "new").length;

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : 0;

  const propStatusColor = (s: Property["status"]) =>
    s === "available" ? "#22C55E" : s === "sold" ? GOLD : s === "rented" ? "#8B5CF6" : colors.mutedForeground;

  const leadStatusColor = (s: Lead["status"]) =>
    s === "new" ? "#22C55E" : s === "contacted" ? GOLD : s === "viewing" ? "#8B5CF6" : colors.mutedForeground;

  const formatPrice = (n: number) =>
    n >= 1000000 ? `${(n / 1000000).toFixed(1)}M SAR` : `${(n / 1000).toFixed(0)}K SAR`;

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
          <View style={[styles.iconBig, { backgroundColor: GOLD + "22" }]}>
            <Feather name="home" size={22} color={GOLD} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.foreground }]}>Royal Homes</Text>
            <Text style={[styles.sub, { color: colors.mutedForeground }]}>Real estate business</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard icon="home" label="Available" value={available} color={GOLD} />
          <View style={{ width: 10 }} />
          <StatCard icon="check-circle" label="Sold" value={sold} color="#22C55E" />
          <View style={{ width: 10 }} />
          <StatCard icon="users" label="New Leads" value={newLeads} color="#8B5CF6" />
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsRow}>
          {[
            { icon: "plus-circle", label: "Add Property", color: GOLD, action: () => setAddPropVisible(true) },
            { icon: "user-plus", label: "Add Lead", color: "#8B5CF6", action: () => setAddLeadVisible(true) },
            { icon: "share-2", label: "Social Post", color: "#EC4899", action: () => {} },
            { icon: "map-pin", label: "Property Visit", color: "#22C55E", action: () => {} },
          ].map(item => (
            <Pressable
              key={item.label}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); item.action(); }}
              style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.actionIcon, { backgroundColor: item.color + "22" }]}>
                <Feather name={item.icon as any} size={18} color={item.color} />
              </View>
              <Text style={[styles.actionLabel, { color: colors.foreground }]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Properties */}
        <SectionHeader
          title="Properties"
          onAction={() => setAddPropVisible(true)}
          actionLabel="+ Add"
        />
        <View style={{ gap: 10, marginBottom: 18 }}>
          {properties.map(p => (
            <GlassCard key={p.id} padding={14}>
              <View style={styles.propRow}>
                <View style={[styles.propIcon, { backgroundColor: GOLD + "22" }]}>
                  <Feather name="home" size={20} color={GOLD} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.propTitle, { color: colors.foreground }]}>{p.title}</Text>
                  <Text style={[styles.propLoc, { color: colors.mutedForeground }]}>{p.location}</Text>
                  <Text style={[styles.propPrice, { color: GOLD }]}>{formatPrice(p.price)}</Text>
                </View>
                <View style={{ gap: 6, alignItems: "flex-end" }}>
                  <Badge label={p.status} color={propStatusColor(p.status)} />
                  <Badge label={p.type} color={colors.mutedForeground} />
                </View>
                <Pressable onPress={() => deleteProperty(p.id)} hitSlop={8} style={{ marginLeft: 8 }}>
                  <Feather name="trash-2" size={14} color={colors.mutedForeground} />
                </Pressable>
              </View>
            </GlassCard>
          ))}
          {properties.length === 0 && (
            <GlassCard>
              <View style={styles.empty}>
                <Feather name="home" size={28} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No properties yet</Text>
              </View>
            </GlassCard>
          )}
        </View>

        {/* Leads */}
        <SectionHeader
          title="Leads Tracker"
          onAction={() => setAddLeadVisible(true)}
          actionLabel="+ Add"
        />
        <View style={{ gap: 10 }}>
          {leads.map(l => (
            <GlassCard key={l.id} padding={14}>
              <View style={styles.leadRow}>
                <View style={[styles.leadAvatar, { backgroundColor: "#8B5CF6" + "22" }]}>
                  <Text style={[styles.leadAvatarText, { color: "#8B5CF6" }]}>{l.name.charAt(0)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.leadName, { color: colors.foreground }]}>{l.name}</Text>
                  <Text style={[styles.leadInterest, { color: colors.mutedForeground }]}>{l.interest}</Text>
                </View>
                <Badge label={l.status} color={leadStatusColor(l.status)} />
                <Pressable onPress={() => deleteLead(l.id)} hitSlop={8} style={{ marginLeft: 8 }}>
                  <Feather name="trash-2" size={14} color={colors.mutedForeground} />
                </Pressable>
              </View>
            </GlassCard>
          ))}
          {leads.length === 0 && (
            <GlassCard>
              <View style={styles.empty}>
                <Feather name="users" size={28} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No leads yet</Text>
              </View>
            </GlassCard>
          )}
        </View>
      </ScrollView>

      <AddModal
        visible={addPropVisible}
        title="Add Property"
        fields={[
          { key: "title", label: "Property Name" },
          { key: "location", label: "Location" },
          { key: "price", label: "Price (SAR)", numeric: true },
        ]}
        onClose={() => setAddPropVisible(false)}
        onSubmit={v => {
          if (v.title?.trim()) {
            addProperty({ title: v.title.trim(), location: v.location ?? "", price: Number(v.price) || 0, type: "villa", status: "available" });
          }
        }}
      />
      <AddModal
        visible={addLeadVisible}
        title="Add Lead"
        fields={[
          { key: "name", label: "Client Name" },
          { key: "phone", label: "Phone" },
          { key: "interest", label: "Interested In" },
        ]}
        onClose={() => setAddLeadVisible(false)}
        onSubmit={v => {
          if (v.name?.trim()) {
            addLead({ name: v.name.trim(), phone: v.phone ?? "", interest: v.interest ?? "", status: "new" });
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
  actionsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 18 },
  actionCard: { width: "47%", borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  actionIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  actionLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  propRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  propIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  propTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  propLoc: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  propPrice: { fontSize: 13, fontFamily: "Inter_700Bold", marginTop: 4 },
  leadRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  leadAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  leadAvatarText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  leadName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  leadInterest: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  empty: { alignItems: "center", paddingVertical: 24, gap: 8 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
