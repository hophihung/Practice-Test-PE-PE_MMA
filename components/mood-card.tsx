import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MoodEntry } from "@/store/moods";

type MoodCardProps = {
  entry: MoodEntry;
  onToggleHighlight: () => void;
};

export default function MoodCard({ entry, onToggleHighlight }: MoodCardProps) {
  const renderDate = () => {
    const date = new Date(entry.date);
    if (Number.isNaN(date.getTime())) {
      return entry.date;
    }
    return date.toISOString().slice(0, 10);
  };

  return (
    <ThemedView style={[styles.card, entry.highlighted && styles.highlighted]}>
      <View style={styles.emojiContainer}>
        <Text style={styles.emoji}>{entry.mood}</Text>
      </View>
      <View style={styles.details}>
        <ThemedText type="defaultSemiBold" style={styles.dateLabel}>
          {renderDate()}
        </ThemedText>
        <ThemedText numberOfLines={3} style={styles.preview}>
          {entry.text?.trim() || "No journal text provided."}
        </ThemedText>
      </View>
      <TouchableOpacity
        onPress={onToggleHighlight}
        style={styles.starButton}
        accessibilityRole="button"
      >
        <Text style={[styles.star, entry.highlighted && styles.starActive]}>
          {entry.highlighted ? "⭐" : "☆"}
        </Text>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    gap: 12,
    borderColor: "#d0d7de",
    backgroundColor: "#fff",
  },
  highlighted: {
    borderColor: "#ffcc00",
    backgroundColor: "#fff8e1",
  },
  emojiContainer: {
    width: 48,
    alignItems: "center",
  },
  emoji: {
    fontSize: 28,
  },
  details: {
    flex: 1,
    gap: 4,
  },
  dateLabel: {
    letterSpacing: 0.5,
  },
  preview: {
    lineHeight: 20,
  },
  starButton: {
    padding: 8,
  },
  star: {
    fontSize: 24,
    color: "#d0d7de",
  },
  starActive: {
    color: "#ffcc00",
  },
});
