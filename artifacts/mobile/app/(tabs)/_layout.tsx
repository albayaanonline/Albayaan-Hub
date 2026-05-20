import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { useSettings } from "@/context/SettingsContext";

export default function TabLayout() {
  const colors = useColors();
  const { t } = useSettings();
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  const tabIcon = (name: string, color: string) => (
    <Feather name={name as any} size={21} color={color} />
  );

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        headerShown: false,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: isIOS ? "transparent" : colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          elevation: 0,
          ...(isWeb ? { height: 84, paddingBottom: 12 } : {}),
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
          ) : isWeb ? (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.card }]} />
          ) : null,
        tabBarLabelStyle: {
          fontSize: 9,
          fontFamily: "Inter_500Medium",
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t.navHome, tabBarIcon: ({ color }) => tabIcon("home", color) }} />
      <Tabs.Screen name="college" options={{ title: t.navCollege, tabBarIcon: ({ color }) => tabIcon("book-open", color) }} />
      <Tabs.Screen name="royalhomes" options={{ title: t.navRealEstate, tabBarIcon: ({ color }) => tabIcon("map-pin", color) }} />
      <Tabs.Screen name="aama" options={{ title: t.navAama, tabBarIcon: ({ color }) => tabIcon("layers", color) }} />
      <Tabs.Screen name="productivity" options={{ title: t.navProductivity, tabBarIcon: ({ color }) => tabIcon("zap", color) }} />
      <Tabs.Screen name="personal" options={{ title: t.navPersonal, tabBarIcon: ({ color }) => tabIcon("user", color) }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({});
