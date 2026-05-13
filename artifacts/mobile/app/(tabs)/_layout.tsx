import { BlurView } from "expo-blur";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Tabs } from "expo-router";
import { Icon, Label, NativeTabs } from "expo-router/unstable-native-tabs";
import { SymbolView } from "expo-symbols";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { useSettings } from "@/context/SettingsContext";

function NativeTabLayout() {
  const { t } = useSettings();
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Icon sf={{ default: "house", selected: "house.fill" }} />
        <Label>{t.navHome}</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="college">
        <Icon sf={{ default: "book", selected: "book.fill" }} />
        <Label>{t.navCollege}</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="royalhomes">
        <Icon sf={{ default: "house.lodge", selected: "house.lodge.fill" }} />
        <Label>{t.navRealEstate}</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="aama">
        <Icon sf={{ default: "paintpalette", selected: "paintpalette.fill" }} />
        <Label>{t.navAama}</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="personal">
        <Icon sf={{ default: "person", selected: "person.fill" }} />
        <Label>{t.navPersonal}</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="productivity">
        <Icon sf={{ default: "bolt", selected: "bolt.fill" }} />
        <Label>{t.navProductivity}</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const colors = useColors();
  const { t } = useSettings();
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  const tabIcon = (name: string, color: string, iosSF?: string) =>
    isIOS && iosSF ? (
      <SymbolView name={iosSF as any} tintColor={color} size={22} />
    ) : (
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
          backgroundColor: isIOS ? "transparent" : colors.background,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          elevation: 0,
          ...(isWeb ? { height: 84 } : {}),
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView intensity={100} tint="dark" style={StyleSheet.absoluteFill} />
          ) : isWeb ? (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]} />
          ) : null,
        tabBarLabelStyle: {
          fontSize: 9,
          fontFamily: "Inter_500Medium",
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t.navHome, tabBarIcon: ({ color }) => tabIcon("home", color, "house") }} />
      <Tabs.Screen name="college" options={{ title: t.navCollege, tabBarIcon: ({ color }) => tabIcon("book-open", color, "book") }} />
      <Tabs.Screen name="royalhomes" options={{ title: t.navRealEstate, tabBarIcon: ({ color }) => tabIcon("home", color, "house.lodge") }} />
      <Tabs.Screen name="aama" options={{ title: t.navAama, tabBarIcon: ({ color }) => tabIcon("layers", color, "paintpalette") }} />
      <Tabs.Screen name="personal" options={{ title: t.navPersonal, tabBarIcon: ({ color }) => tabIcon("user", color, "person") }} />
      <Tabs.Screen name="productivity" options={{ title: t.navProductivity, tabBarIcon: ({ color }) => tabIcon("zap", color, "bolt") }} />
    </Tabs>
  );
}

export default function TabLayout() {
  if (isLiquidGlassAvailable()) return <NativeTabLayout />;
  return <ClassicTabLayout />;
}

const styles = StyleSheet.create({});
