import DateTimePicker, {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { moodIcons } from "@/data/moods";
import { useMoodsStore } from "@/store/moods";
import { generateSuggestion } from "@/utils/wellness";

export default function AddEntryScreen() {
  const router = useRouter();
  const addMood = useMoodsStore((state) => state.addMood);
  const [entryDate, setEntryDate] = useState<Date>(new Date());
  const [mood, setMood] = useState<string>(moodIcons[0]);
  const [text, setText] = useState<string>("");
  const [highlighted, setHighlighted] = useState<boolean>(false);
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const suggestion = useMemo(
    () => generateSuggestion(mood, text),
    [mood, text]
  );

  const onSave = () => {
    if (!mood) {
      Alert.alert("Mood required", "Please pick a mood before saving.");
      return;
    }
    if (!text.trim()) {
      Alert.alert(
        "Journal required",
        "Share a few thoughts to save your entry."
      );
      return;
    }
    addMood({
      date: entryDate.toISOString(),
      mood,
      text: text.trim(),
      highlighted,
    });
    router.back();
  };

  const openDatePicker = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        mode: "date",
        value: entryDate,
        onChange: (_event: DateTimePickerEvent, selectedDate?: Date) => {
          if (selectedDate) setEntryDate(selectedDate);
        },
      });
    } else {
      setShowDatePicker(true);
    }
  };

  const onDateChange = (_event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === "ios") {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setEntryDate(selectedDate);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ThemedView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <ThemedText type="title" style={styles.title}>
            Log a new mood
          </ThemedText>

          <ThemedView style={styles.card}>
            <ThemedText type="subtitle">Date</ThemedText>
            <TouchableOpacity
              onPress={openDatePicker}
              style={styles.dateButton}
            >
              <Text style={styles.dateValue}>
                {entryDate.toLocaleDateString()}
              </Text>
              <Text style={styles.dateHint}>Tap to change</Text>
            </TouchableOpacity>
            {Platform.OS === "ios" && showDatePicker && (
              <DateTimePicker
                value={entryDate}
                mode="date"
                display="inline"
                onChange={onDateChange}
              />
            )}
          </ThemedView>

          <ThemedView style={styles.card}>
            <ThemedText type="subtitle">Mood</ThemedText>
            <Text style={styles.hintText}>
              Pick the emoji that best captures this moment.
            </Text>
            <View style={styles.moodGrid}>
              {moodIcons.map((icon) => (
                <TouchableOpacity
                  key={icon}
                  style={[
                    styles.moodPill,
                    mood === icon && styles.moodPillActive,
                  ]}
                  onPress={() => setMood(icon)}
                >
                  <Text style={styles.moodText}>{icon}</Text>
                  {mood === icon && (
                    <Text style={styles.moodBadge}>Selected</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </ThemedView>

          <ThemedView style={styles.card}>
            <ThemedText type="subtitle">Journal entry</ThemedText>
            <Text style={styles.hintText}>
              A few sentences help the AI tailor your wellness tip.
            </Text>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="How are you feeling today?"
              multiline
              textAlignVertical="top"
              style={styles.journalInput}
            />
          </ThemedView>

          <ThemedView style={styles.card}>
            <View style={styles.highlightRow}>
              <View style={styles.highlightCopy}>
                <ThemedText type="subtitle">Mark as highlight</ThemedText>
                <Text style={styles.hintText}>
                  Pin this entry so it stands out on your timeline.
                </Text>
              </View>
              <Switch
                value={highlighted}
                onValueChange={setHighlighted}
                thumbColor={highlighted ? "#2f95dc" : undefined}
              />
            </View>
          </ThemedView>

          <ThemedView style={styles.card}>
            <ThemedText type="subtitle">AI wellness suggestion</ThemedText>
            <ThemedView style={styles.suggestionBox}>
              <ThemedText>{suggestion}</ThemedText>
            </ThemedView>
          </ThemedView>

          <TouchableOpacity onPress={onSave} style={styles.saveButton}>
            <ThemedText type="subtitle" style={styles.saveButtonText}>
              Save entry
            </ThemedText>
          </TouchableOpacity>
        </ScrollView>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  scrollContent: {
    paddingBottom: 40,
    gap: 24,
  },
  title: {
    textAlign: "center",
  },
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2f95dc22",
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  dateButton: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderColor: "#2f95dc44",
    backgroundColor: "#f7fbff",
    gap: 4,
  },
  dateValue: {
    fontSize: 16,
    fontWeight: "600",
  },
  dateHint: {
    fontSize: 12,
    color: "#5f6b7a",
  },
  moodGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  moodPill: {
    width: 72,
    paddingVertical: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#d0d7de",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    gap: 6,
  },
  moodPillActive: {
    backgroundColor: "#e8f5ff",
    borderColor: "#2f95dc",
  },
  moodText: {
    fontSize: 26,
  },
  moodBadge: {
    fontSize: 11,
    color: "#2f95dc",
    fontWeight: "600",
  },
  hintText: {
    fontSize: 13,
    color: "#5f6b7a",
  },
  journalInput: {
    minHeight: 140,
    borderWidth: 1,
    borderRadius: 14,
    padding: 18,
    fontSize: 16,
    lineHeight: 22,
    borderColor: "#d0d7de",
    backgroundColor: "#fff",
  },
  suggestionBox: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2f95dc44",
    backgroundColor: "#f0f7ff",
  },
  highlightRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  highlightCopy: {
    flex: 1,
  },
  saveButton: {
    marginTop: 12,
    borderRadius: 12,
    paddingVertical: 14,
    backgroundColor: "#2f95dc",
    alignItems: "center",
    shadowColor: "#2f95dc",
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  saveButtonText: {
    color: "#fff",
  },
});
