import DateTimePicker, {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import MoodCard from "@/components/mood-card";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { moodIcons } from "@/data/moods";
import { MoodFilters, useMoodsStore } from "@/store/moods";

type DateTarget = "from" | "to";

export default function HomeScreen() {
  const router = useRouter();
  const fetchMoods = useMoodsStore((state) => state.fetchMoods);
  const toggleHighlight = useMoodsStore((state) => state.toggleHighlight);
  const setFilters = useMoodsStore((state) => state.setFilters);
  const clearFilters = useMoodsStore((state) => state.clearFilters);
  const filters = useMoodsStore((state) => state.filters);
  const stats = useMoodsStore((state) => state.stats);
  const filtered = useMoodsStore((state) => state.filtered);
  const isLoading = useMoodsStore((state) => state.isLoading);
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  useEffect(() => {
    fetchMoods();
  }, [fetchMoods]);

  const onSearchChange = useCallback(
    (value: string) => {
      setFilters({ q: value });
    },
    [setFilters]
  );

  const handleDateChange = useCallback(
    (target: DateTarget, event: DateTimePickerEvent, date?: Date) => {
      if (Platform.OS === "ios") {
        if (target === "from") setShowFromPicker(false);
        else setShowToPicker(false);
      }
      if (!date) {
        return;
      }
      setFilters({ [target]: date.toISOString() } as Partial<MoodFilters>);
    },
    [setFilters]
  );

  const openPicker = useCallback(
    (target: DateTarget) => {
      const current = filters[target]
        ? new Date(filters[target] as string)
        : new Date();
      if (Platform.OS === "android") {
        DateTimePickerAndroid.open({
          mode: "date",
          value: current,
          onChange: (event, date) =>
            handleDateChange(target, event, date || undefined),
        });
      } else {
        if (target === "from") setShowFromPicker(true);
        else setShowToPicker(true);
      }
    },
    [filters, handleDateChange]
  );

  const filterHeader = (
    <View style={styles.headerContainer}>
      <View style={styles.titleRow}>
        <ThemedText type="title">Wellness Journal</ThemedText>
        <ThemedText type="subtitle">
          Track moods, highlights, and reflections.
        </ThemedText>
      </View>
      <View style={styles.summaryRow}>
        <SummaryChip label="Most common (7d)" value={stats.mostCommon ?? "—"} />
        <SummaryChip
          label="Streak"
          value={`${stats.streak} day${stats.streak === 1 ? "" : "s"}`}
        />
        <SummaryChip label="Highlights" value={String(stats.highlights)} />
      </View>

      <View style={styles.filterCard}>
        <TextInput
          placeholder="Search keyword or date"
          value={filters.q ?? ""}
          onChangeText={onSearchChange}
          style={styles.searchInput}
          autoCorrect={false}
        />
        <View style={styles.dateRow}>
          <FilterButton
            label={filters.from ? formatDisplayDate(filters.from) : "From date"}
            onPress={() => openPicker("from")}
          />
          <FilterButton
            label={filters.to ? formatDisplayDate(filters.to) : "To date"}
            onPress={() => openPicker("to")}
          />
          <TouchableOpacity onPress={clearFilters} style={styles.clearButton}>
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.moodChips}
        >
          <MoodChip
            label="All"
            selected={!filters.mood}
            onPress={() => setFilters({ mood: undefined })}
          />
          {moodIcons.map((icon) => (
            <MoodChip
              key={icon}
              label={icon}
              selected={filters.mood === icon}
              onPress={() =>
                setFilters({ mood: filters.mood === icon ? undefined : icon })
              }
            />
          ))}
        </ScrollView>
      </View>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MoodCard
            entry={item}
            onToggleHighlight={() => toggleHighlight(item.id)}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={filterHeader}
        ListEmptyComponent={!isLoading ? <EmptyState /> : null}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchMoods} />
        }
      />

      {Platform.OS === "ios" && showFromPicker && (
        <DateTimePicker
          mode="date"
          value={filters.from ? new Date(filters.from) : new Date()}
          onChange={(event, date) =>
            handleDateChange("from", event, date ?? undefined)
          }
        />
      )}
      {Platform.OS === "ios" && showToPicker && (
        <DateTimePicker
          mode="date"
          value={filters.to ? new Date(filters.to) : new Date()}
          onChange={(event, date) =>
            handleDateChange("to", event, date ?? undefined)
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/add-entry")}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </ThemedView>
  );
}

const formatDisplayDate = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  return date.toLocaleDateString();
};

const SummaryChip = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.summaryChip}>
    <ThemedText type="defaultSemiBold">{value}</ThemedText>
    <ThemedText style={styles.summaryLabel}>{label}</ThemedText>
  </View>
);

const FilterButton = ({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) => (
  <TouchableOpacity onPress={onPress} style={styles.filterButton}>
    <Text>{label}</Text>
  </TouchableOpacity>
);

const MoodChip = ({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    onPress={onPress}
    style={[styles.moodChip, selected && styles.moodChipSelected]}
  >
    <Text style={styles.moodLabel}>{label}</Text>
  </TouchableOpacity>
);

const EmptyState = () => (
  <View style={styles.emptyState}>
    <ThemedText type="subtitle">No entries yet.</ThemedText>
    <ThemedText>Add a mood to get started.</ThemedText>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 120,
  },
  headerContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  titleRow: {
    marginBottom: 12,
    gap: 4,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  summaryChip: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  summaryLabel: {
    marginTop: 4,
    fontSize: 12,
  },
  filterCard: {
    marginTop: 16,
    borderRadius: 12,
    padding: 12,
    gap: 12,
    borderWidth: 1,
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  clearButton: {
    marginLeft: "auto",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  clearText: {
    color: "#ff3b30",
  },
  moodChips: {
    gap: 8,
    paddingVertical: 4,
  },
  moodChip: {
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  moodChipSelected: {
    backgroundColor: "#e0f7ff",
  },
  moodLabel: {
    fontSize: 16,
  },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 32,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2f95dc",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  fabText: {
    fontSize: 32,
    color: "#fff",
    marginTop: -2,
  },
  emptyState: {
    alignItems: "center",
    padding: 32,
    gap: 8,
  },
});
