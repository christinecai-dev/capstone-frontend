import React, { useCallback, useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import EventCard from "../components/EventCard";
import ExpenseCard from "../components/ExpenseCard";
import HorseCard from "../components/HorseCard";
import LessonCard from "../components/LessonCard";
import Loading from "../components/Loading";
import { useAuth } from "../context/AuthContext";
import { eventsApi, expensesApi, horsesApi, lessonsApi, showsApi } from "../services/api";

function getRecordHorseId(record) {
  const rawHorseId = record?.horseId || record?.horse?._id || record?.horse;
  return typeof rawHorseId === "object" ? rawHorseId?._id || rawHorseId?.name : rawHorseId;
}

function getRecordDate(record) {
  return record?.showTime || record?.date || record?.dateTime || "";
}

function getEventLabel(record) {
  if (record?.showTime || record?.showName) {
    return record.showName || "Horse Show";
  }

  if (record?.type === "lesson") {
    return "Lesson";
  }

  if (record?.title) {
    return record.title;
  }

  const typeLabels = {
    farrier: "Farrier",
    deworming: "Deworming",
    vaccination: "Vaccination",
    vet: "Vet",
    board: "Board",
    lesson: "Lesson",
    horse_show: "Horse Show",
  };

  return typeLabels[record?.type] || "Event";
}

function getNextUpcomingEvent(horseId, records) {
  const now = Date.now();

  return records
    .filter((record) => getRecordHorseId(record) === horseId)
    .map((record) => ({
      label: getEventLabel(record),
      date: getRecordDate(record),
    }))
    .filter((record) => {
      const eventTime = new Date(record.date).getTime();
      return record.date && !Number.isNaN(eventTime) && eventTime >= now;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0] || null;
}

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState({ horses: [], events: [], lessons: [], shows: [], expenses: [] });

  const loadDashboard = useCallback(async () => {
    try {
      setError("");
      if (user?.role === "owner") {
        const [horsesResponse, eventsResponse, lessonsResponse, showsResponse, expensesResponse] = await Promise.allSettled([
          horsesApi.getAll(),
          eventsApi.getAll(),
          lessonsApi.getAll(),
          showsApi.getAll(),
          expensesApi.getAll(),
        ]);

        setData({
          horses: horsesResponse.status === "fulfilled" ? horsesResponse.value.data || [] : [],
          events: eventsResponse.status === "fulfilled" ? eventsResponse.value.data || [] : [],
          lessons: lessonsResponse.status === "fulfilled" ? lessonsResponse.value.data || [] : [],
          shows: showsResponse.status === "fulfilled" ? showsResponse.value.data || [] : [],
          expenses: expensesResponse.status === "fulfilled" ? expensesResponse.value.data || [] : [],
        });
      } else {
        const [lessonsResponse, showsResponse] = await Promise.all([
          lessonsApi.getAll(),
          showsApi.getAll(),
        ]);

        setData({
          horses: [],
          events: [],
          lessons: lessonsResponse.data || [],
          shows: showsResponse.data || [],
          expenses: [],
        });
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load the dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.role]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <Loading message="Loading your dashboard..." />;
  }

  const combinedHorseEvents = [...data.events, ...data.lessons, ...data.shows];
  const hasItems = data.events.length || data.lessons.length || data.shows.length || data.expenses.length;
  const showOwnerQuickActions = user?.role === "owner" && data.horses.length > 0 && !hasItems;
  const showTrainerQuickActions = user?.role === "trainer" && !data.lessons.length && !data.shows.length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {
        setRefreshing(true);
        loadDashboard();
      }} />}
    >
      <Text style={styles.title}>Welcome, {user?.name || "Rider"}</Text>
      <Text style={styles.subtitle}>
        {user?.role === "owner"
          ? "Choose a horse to view its important dates, vaccination records, deworming history, and farrier notes."
          : "Track upcoming lessons, shows, and your show-day timing."}
      </Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {user?.role === "owner" && data.horses.length ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Horses</Text>
          {data.horses.map((horse) => (
            <HorseCard
              key={horse._id || horse.name}
              horse={horse}
              nextEvent={getNextUpcomingEvent(horse._id, combinedHorseEvents)}
              onOpenDates={() =>
                navigation.navigate("Horses", {
                  screen: "HorseImportantDates",
                  params: { horse },
                })
              }
            />
          ))}
        </View>
      ) : null}

      {!error && showOwnerQuickActions ? (
        <View style={styles.quickActionsCard}>
          <Text style={styles.quickActionsTitle}>Start building your schedule</Text>
          <Text style={styles.quickActionsBody}>
            Choose your horse and add the first dates, notes, lessons, or expenses you want to track.
          </Text>
          <View style={styles.actionRow}>
            <Pressable style={styles.primaryButton} onPress={() => navigation.navigate("ImportantDates", { screen: "AddEvent" })}>
              <Text style={styles.primaryButtonText}>Add Event</Text>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={() => navigation.navigate("Expenses", { screen: "AddExpense" })}>
              <Text style={styles.secondaryButtonText}>Add Expense</Text>
            </Pressable>
          </View>
          <View style={styles.actionRow}>
            <Pressable style={styles.secondaryButton} onPress={() => navigation.navigate("Lessons", { screen: "AddLesson" })}>
              <Text style={styles.secondaryButtonText}>Add Lesson</Text>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={() => navigation.navigate("Shows", { screen: "AddShow" })}>
              <Text style={styles.secondaryButtonText}>Add Show</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {!error && showTrainerQuickActions ? (
        <View style={styles.quickActionsCard}>
          <Text style={styles.quickActionsTitle}>No lessons or shows yet</Text>
          <Text style={styles.quickActionsBody}>
            Start with your first lesson or show schedule to populate the trainer dashboard.
          </Text>
          <View style={styles.actionRow}>
            <Pressable style={styles.primaryButton} onPress={() => navigation.navigate("Lessons", { screen: "AddLesson" })}>
              <Text style={styles.primaryButtonText}>Add Lesson</Text>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={() => navigation.navigate("Shows", { screen: "AddShow" })}>
              <Text style={styles.secondaryButtonText}>Add Show Schedule</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {!error && !hasItems && !showOwnerQuickActions && !showTrainerQuickActions ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No upcoming items</Text>
          <Text style={styles.emptyBody}>
            {user?.role === "owner"
              ? "Use the quick actions to add your first important date, expense, lesson, or show."
              : "Add lessons or show entries to start building your schedule."}
          </Text>
        </View>
      ) : null}

      {user?.role === "trainer" && data.events.length ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Important Dates</Text>
          {data.events.slice(0, 3).map((event) => (
            <EventCard key={event._id || `${event.title}-${event.date}`} event={event} />
          ))}
        </View>
      ) : null}

      {data.lessons.length ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lesson Schedule</Text>
          {data.lessons.slice(0, 3).map((lesson) => (
            <LessonCard key={lesson._id || `${lesson.date}-${lesson.location}`} lesson={lesson} />
          ))}
        </View>
      ) : null}

      {user?.role === "trainer" && data.expenses.length ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Expenses</Text>
          {data.expenses.slice(0, 3).map((expense) => (
            <ExpenseCard key={expense._id || `${expense.category}-${expense.date}`} expense={expense} />
          ))}
        </View>
      ) : null}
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
    paddingBottom: 130,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#3f2e24",
  },
  subtitle: {
    color: "#6f6257",
    marginTop: 6,
    marginBottom: 18,
    lineHeight: 21,
  },
  section: {
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#4f3e34",
    marginBottom: 10,
  },
  emptyCard: {
    backgroundColor: "#fffaf4",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e9dece",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#4b372b",
    marginBottom: 8,
  },
  emptyBody: {
    color: "#6d6055",
    lineHeight: 21,
  },
  error: {
    color: "#a94438",
    marginBottom: 10,
  },
  quickActionsCard: {
    backgroundColor: "#fffaf4",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e1d4c2",
    marginBottom: 14,
  },
  quickActionsTitle: {
    color: "#4b372b",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  quickActionsBody: {
    color: "#6d6055",
    lineHeight: 21,
    marginBottom: 14,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: "#6f4e37",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: "#efe5d6",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#5d4a3f",
    fontWeight: "700",
  },
});
