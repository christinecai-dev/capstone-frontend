import React, { useCallback, useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import LessonCard from "../components/LessonCard";
import Loading from "../components/Loading";
import { lessonsApi } from "../services/api";
import { formatDate } from "../utils/dateHelpers";

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getMonthLabel(date) {
  return date.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

function getDateKey(dateValue) {
  const date = new Date(dateValue);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function buildCalendarDays(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const calendarStart = new Date(year, month, 1 - startOffset);

  return Array.from({ length: 42 }, (_, index) => {
    const cellDate = new Date(calendarStart);
    cellDate.setDate(calendarStart.getDate() + index);
    return cellDate;
  });
}

export default function LessonScheduleScreen({ navigation }) {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDateKey, setSelectedDateKey] = useState(() => getDateKey(new Date()));

  const loadLessons = useCallback(async () => {
    try {
      setError("");
      const response = await lessonsApi.getAll();
      setLessons(response.data || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load lessons.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadLessons();
    }, [loadLessons])
  );

  if (loading) {
    return <Loading message="Loading lesson schedule..." />;
  }

  const calendarDays = buildCalendarDays(visibleMonth);
  const lessonsByDate = lessons.reduce((groups, lesson) => {
    const key = getDateKey(lesson.date || lesson.dateTime);
    const current = groups[key] || [];
    current.push(lesson);
    groups[key] = current;
    return groups;
  }, {});
  const selectedDayLessons = lessonsByDate[selectedDateKey] || [];
  const selectedDate = new Date(`${selectedDateKey}T12:00:00`);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {
        setRefreshing(true);
        loadLessons();
      }} />}
    >
      <View style={styles.headerBlock}>
        <Text style={styles.title}>Lesson Calendar</Text>
        <Text style={styles.helpText}>Pick a day to review lessons or add a new one.</Text>
        <Pressable style={styles.linkButton} onPress={() => navigation.navigate("ShowScheduleList")}>
          <Text style={styles.linkButtonText}>Open Show Schedule</Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.calendarCard}>
        <View style={styles.monthHeader}>
          <Pressable
            style={styles.monthButton}
            onPress={() =>
              setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))
            }
          >
            <Text style={styles.monthButtonText}>Prev</Text>
          </Pressable>
          <Text style={styles.monthTitle}>{getMonthLabel(visibleMonth)}</Text>
          <Pressable
            style={styles.monthButton}
            onPress={() =>
              setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))
            }
          >
            <Text style={styles.monthButtonText}>Next</Text>
          </Pressable>
        </View>

        <View style={styles.weekdayRow}>
          {WEEKDAY_LABELS.map((label) => (
            <Text key={label} style={styles.weekdayLabel}>{label}</Text>
          ))}
        </View>

        <View style={styles.grid}>
          {calendarDays.map((day) => {
            const dateKey = getDateKey(day);
            const lessonCount = lessonsByDate[dateKey]?.length || 0;
            const isCurrentMonth = day.getMonth() === visibleMonth.getMonth();
            const isSelected = dateKey === selectedDateKey;

            return (
              <Pressable
                key={dateKey}
                style={[
                  styles.dayCell,
                  isSelected && styles.dayCellSelected,
                ]}
                onPress={() => setSelectedDateKey(dateKey)}
              >
                <Text
                  style={[
                    styles.dayNumber,
                    !isCurrentMonth && styles.dayNumberMuted,
                    isSelected && styles.dayNumberSelected,
                  ]}
                >
                  {day.getDate()}
                </Text>
                {lessonCount ? <Text style={styles.lessonMarker}>{lessonCount}</Text> : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.selectedDayCard}>
        <Text style={styles.selectedDayTitle}>{formatDate(selectedDate.toISOString())}</Text>
        <Text style={styles.selectedDayBody}>
          {selectedDayLessons.length
            ? `${selectedDayLessons.length} lesson${selectedDayLessons.length === 1 ? "" : "s"} scheduled.`
            : "No lessons on this day yet."}
        </Text>
        <Pressable
          style={styles.addButton}
          onPress={() => navigation.navigate("AddLesson", { selectedDate: selectedDate.toISOString() })}
        >
          <Text style={styles.addButtonText}>Add Lesson On This Day</Text>
        </Pressable>
      </View>

      {!selectedDayLessons.length && !error ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Nothing scheduled yet</Text>
          <Text style={styles.emptyText}>Choose a day on the calendar and add a lesson there.</Text>
        </View>
      ) : null}

      {selectedDayLessons.map((lesson) => (
        <LessonCard
          key={lesson._id || `${lesson.date}-${lesson.location}`}
          lesson={lesson}
          onPress={() => navigation.navigate("AddLesson", { lesson })}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f3eb",
  },
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  headerBlock: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#3f2e24",
  },
  helpText: {
    color: "#6f6257",
    marginTop: 4,
  },
  linkButton: {
    alignSelf: "flex-start",
    marginTop: 10,
    backgroundColor: "#efe5d6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  linkButtonText: {
    color: "#5d4a3f",
    fontWeight: "700",
    fontSize: 12,
  },
  calendarCard: {
    backgroundColor: "#fffaf4",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#eadfce",
    marginBottom: 14,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#3f2e24",
  },
  monthButton: {
    backgroundColor: "#efe5d6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  monthButtonText: {
    color: "#5d4a3f",
    fontWeight: "700",
    fontSize: 12,
  },
  weekdayRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  weekdayLabel: {
    flex: 1,
    textAlign: "center",
    color: "#8a7a6d",
    fontSize: 12,
    fontWeight: "700",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  dayCell: {
    width: "13.2%",
    minHeight: 56,
    backgroundColor: "#f7efe4",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    marginBottom: 8,
  },
  dayCellSelected: {
    backgroundColor: "#6f4e37",
  },
  dayNumber: {
    color: "#4b372b",
    fontWeight: "700",
  },
  dayNumberMuted: {
    color: "#b2a395",
  },
  dayNumberSelected: {
    color: "#fff",
  },
  lessonMarker: {
    marginTop: 4,
    minWidth: 20,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: "hidden",
    textAlign: "center",
    backgroundColor: "#e9dcc7",
    color: "#5d4a3f",
    fontSize: 11,
    fontWeight: "700",
  },
  selectedDayCard: {
    backgroundColor: "#fffaf4",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#eadfce",
    marginBottom: 14,
  },
  selectedDayTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#3f2e24",
    marginBottom: 6,
  },
  selectedDayBody: {
    color: "#6f6257",
    lineHeight: 20,
    marginBottom: 12,
  },
  addButton: {
    alignSelf: "flex-start",
    backgroundColor: "#6f4e37",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },
  emptyCard: {
    backgroundColor: "#fffaf4",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#eadfce",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#4b372b",
    marginBottom: 8,
  },
  emptyText: {
    color: "#6f6257",
    lineHeight: 20,
  },
  error: {
    color: "#a94438",
    marginBottom: 12,
  },
});
