import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

interface TaskItemProps {
  title: string;
  done: boolean;
  onToggle: () => void;
  onDelete?: () => void;
  accent?: string;
}

export function TaskItem({ title, done, onToggle, onDelete, accent }: TaskItemProps) {
  const colors = useColors();
  const color = accent ?? colors.primary;

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle();
  };

  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Pressable onPress={handleToggle} style={styles.check}>
        <View
          style={[
            styles.checkbox,
            {
              borderColor: done ? color : colors.border,
              backgroundColor: done ? color : "transparent",
            },
          ]}
        >
          {done && <Feather name="check" size={11} color="#fff" />}
        </View>
      </Pressable>
      <Text
        style={[
          styles.title,
          {
            color: done ? colors.mutedForeground : colors.foreground,
            textDecorationLine: done ? "line-through" : "none",
          },
        ]}
        numberOfLines={2}
      >
        {title}
      </Text>
      {onDelete && (
        <Pressable onPress={onDelete} style={styles.del} hitSlop={8}>
          <Feather name="x" size={14} color={colors.mutedForeground} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 12,
  },
  check: {
    padding: 2,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  del: {
    paddingLeft: 4,
  },
});
