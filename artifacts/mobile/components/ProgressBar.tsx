import React from "react";
import { StyleSheet, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface ProgressBarProps {
  progress: number;
  color?: string;
  height?: number;
}

export function ProgressBar({ progress, color, height = 6 }: ProgressBarProps) {
  const colors = useColors();
  const clamp = Math.min(1, Math.max(0, progress));
  return (
    <View style={[styles.track, { backgroundColor: colors.muted, height }]}>
      <View
        style={[
          styles.fill,
          {
            width: `${clamp * 100}%` as any,
            backgroundColor: color ?? colors.primary,
            height,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: 99,
    overflow: "hidden",
    width: "100%",
  },
  fill: {
    borderRadius: 99,
  },
});
