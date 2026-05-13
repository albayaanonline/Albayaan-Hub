import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";

const WA_URL = "https://wa.me/252656042512";
const WA_GREEN = "#25D366";
const NATIVE = Platform.OS !== "web";

export function FloatingWhatsApp() {
  const pulse = useRef(new Animated.Value(1)).current;
  const [expanded, setExpanded] = useState(false);
  const tooltipAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.16, duration: 900, useNativeDriver: NATIVE }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: NATIVE }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const toggle = () => {
    const next = !expanded;
    setExpanded(next);
    Animated.spring(tooltipAnim, {
      toValue: next ? 1 : 0,
      useNativeDriver: NATIVE,
      tension: 90,
      friction: 10,
    }).start();
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const openWhatsApp = () => {
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Linking.openURL(WA_URL);
  };

  const tooltipOpacity = tooltipAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const tooltipScale = tooltipAnim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });
  const pulseOpacity = pulse.interpolate({ inputRange: [1, 1.16], outputRange: [0.45, 0] });

  return (
    <View style={styles.wrapper}>
      {/* Pulse ring */}
      <Animated.View
        style={[styles.pulseRing, { transform: [{ scale: pulse }], opacity: pulseOpacity }]}
      />

      {/* Tooltip */}
      {expanded && (
        <Animated.View
          style={[
            styles.tooltip,
            { opacity: tooltipOpacity, transform: [{ scale: tooltipScale }] },
          ]}
        >
          <Pressable onPress={openWhatsApp} style={styles.tooltipInner}>
            <Text style={styles.tooltipTitle}>WhatsApp Support</Text>
            <Text style={styles.tooltipSub}>Taageero WhatsApp</Text>
            <View style={styles.tooltipNumberRow}>
              <Text style={styles.tooltipNumber}>+252 65 6042512</Text>
            </View>
            <Pressable onPress={openWhatsApp} style={styles.openBtn}>
              <Text style={styles.openBtnText}>Open Chat →</Text>
            </Pressable>
          </Pressable>
        </Animated.View>
      )}

      {/* FAB */}
      <Pressable
        onPress={toggle}
        onLongPress={openWhatsApp}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: WA_GREEN, transform: [{ scale: pressed ? 0.93 : 1 }] },
        ]}
      >
        {expanded ? (
          <Text style={styles.closeIcon}>✕</Text>
        ) : (
          <Text style={styles.waEmoji}>💬</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    bottom: 94,
    right: 16,
    alignItems: "flex-end",
    zIndex: 99999,
    elevation: 99999,
  },
  pulseRing: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: WA_GREEN,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#25D366",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 14,
  },
  waEmoji: { fontSize: 26, lineHeight: 30 },
  closeIcon: { color: "#fff", fontSize: 18, fontWeight: "700" },
  tooltip: {
    marginBottom: 10,
    backgroundColor: "#075E54",
    borderRadius: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 14,
    minWidth: 210,
    overflow: "hidden",
  },
  tooltipInner: {
    padding: 16,
  },
  tooltipTitle: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  tooltipSub: {
    color: "#A7F3D0",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginBottom: 10,
  },
  tooltipNumberRow: {
    backgroundColor: "#128C7E",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 10,
    alignSelf: "flex-start",
  },
  tooltipNumber: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  openBtn: {
    backgroundColor: WA_GREEN,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 9,
    alignSelf: "flex-start",
  },
  openBtnText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
});
