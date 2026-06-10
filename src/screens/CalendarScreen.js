import React, { useCallback, useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import AccessDenied from "../components/AccessDenied";
import EventCard from "../components/EventCard";
import Loading from "../components/Loading";
import { useAuth } from "../context/AuthContext";
import { eventsApi } from "../services/api";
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

function formatTimeOnly(dateValue) {
  return new Date(dateValue).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatEventTypeLabel(type) {
  if (!type) {
    return "Event";
  }

  return type
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getHorseLabel(event) {
  if (typeof event?.horseId === "object" && event.horseId) {
    return event.horseId.name || event.horseId._id || "";
  }

  if (typeof event?.horse === "object" && event.horse) {
    return event.horse.name || event.horse._id || "";
  }

  return typeof event?.horseId === "string" ? event.horseId : "";
}

export default function CalendarScreen({ navigation }) {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDateKey, setSelectedDateKey] = useState(() => getDateKey(new Date()));

  const loadEvents = useCallback(async () => {
    try {
      setError("");
      const response = await eventsApi.getAll();
      setEvents(response.data || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load calendar events.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadEvents();
    }, [loadEvents])
  );

  if (user?.role !== "owner") {
    return <AccessDenied message="Important horse dates are only available to owners." />;
  }

  if (loading) {
    return <Loading message="Loading important dates..." />;
  }

  const calendarDays = buildCalendarDays(visibleMonth);
  const eventsByDate = events.reduce((groups, event) => {
    const key = getDateKey(event.date);
    const current = groups[key] || [];
    current.push(event);
    groups[key] = current;
    return groups;
  }, {});
  const selectedDateEvents = eventsByDate[selectedDateKey] || [];
  const selectedDate = new Date(`${selectedDateKey}T12:00:00`);
  const nextUpcomingEvent = events
    .filter((event) => {
      const eventDate = new Date(event.date);
      return !Number.isNaN(eventDate.getTime()) && eventDate >= new Date();
    })
    .sort((left, right) => new Date(left.date) - new Date(right.date))[0];
  const nextHorseLabel = nextUpcomingEvent ? getHorseLabel(nextUpcomingEvent) : "";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {
        setRefreshing(true);
        loadEvents();
      }} />}
    >
      <View style={styles.headerBlock}>
        <Text style={styles.title}>Horse Management Calendar</Text>
        <Pressable
          style={styles.linkButton}
          onPress={() => navigation.navigate("ShowScheduleList")}
        >
          <Text style={styles.linkButtonText}>Open Show Schedule</Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {nextUpcomingEvent ? (
        <Pressable
          style={styles.nextEventCard}
          onPress={() => setSelectedDateKey(getDateKey(nextUpcomingEvent.date))}
        >
          <Text style={styles.nextEventLabel}>Next Event</Text>
          <Text style={styles.nextEventTitle}>
            {nextUpcomingEvent.type === "lesson"
              ? `Lesson at ${formatTimeOnly(nextUpcomingEvent.date)}`
              : formatEventTypeLabel(nextUpcomingEvent.type)}
          </Text>
          <Text style={styles.nextEventMeta}>
            {formatDate(nextUpcomingEvent.date)}
            {nextUpcomingEvent.type === "lesson" ? "" : ` at ${formatTimeOnly(nextUpcomingEvent.date)}`}
            {nextHorseLabel ? ` · ${nextHorseLabel}` : ""}
          </Text>
        </Pressable>
      ) : null}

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

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={styles.legendDot} />
            <Text style={styles.legendText}>Has event</Text>
          </View>
        </View>

        <View style={styles.grid}>
          {calendarDays.map((day) => {
            const dateKey = getDateKey(day);
            const eventCount = eventsByDate[dateKey]?.length || 0;
            const isCurrentMonth = day.getMonth() === visibleMonth.getMonth();
            const isSelected = dateKey === selectedDateKey;
            const hasEvents = eventCount > 0;

            return (
              <Pressable
                key={dateKey}
                style={[
                  styles.dayCell,
                  hasEvents && styles.dayCellHasEvents,
                  isSelected && styles.dayCellSelected,
                ]}
                onPress={() => setSelectedDateKey(dateKey)}
              >
                <Text
                  style={[
                    styles.dayNumber,
                    !isCurrentMonth && styles.dayNumberMuted,
                    hasEvents && styles.dayNumberHasEvents,
                    isSelected && styles.dayNumberSelected,
                  ]}
                >
                  {day.getDate()}
                </Text>
                {hasEvents ? (
                  <>
                    <View style={[styles.eventDot, isSelected && styles.eventDotSelected]} />
                    <Text style={[styles.eventLabel, isSelected && styles.eventLabelSelected]}>
                      {eventCount === 1 ? "Event" : `${eventCount} Events`}
                    </Text>
                  </>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.selectedDayCard}>
        <Text style={styles.selectedDayTitle}>{formatDate(selectedDate.toISOString())}</Text>
        <Text style={styles.selectedDayBody}>
          {selectedDateEvents.length
            ? `${selectedDateEvents.length} record${selectedDateEvents.length === 1 ? "" : "s"} scheduled.`
            : "No events on this day yet."}
        </Text>

        {!selectedDateEvents.length && !error ? (
          <View style={styles.inlineEmptyState} />
        ) : null}

        {selectedDateEvents.length ? (
          <View style={styles.selectedEventsList}>
            {selectedDateEvents.map((event) => (
              <EventCard
                key={event._id || `${event.title}-${event.date}`}
                event={event}
                showDate={event.type === "lesson"}
                hideTitle={event.type === "lesson"}
                onPress={
                  event.type === "lesson"
                    ? () => navigation.navigate("AddEvent", { event })
                    : undefined
                }
              />
            ))}
          </View>
        ) : null}

        <Pressable
          style={styles.addButton}
          onPress={() => navigation.navigate("AddEvent", { selectedDate: selectedDate.toISOString() })}
        >
          <Text style={styles.addButtonText}>Add Event for This Day</Text>
        </Pressable>
      </View>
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
    fontSize: 20,
    fontWeight: "700",
    color: "#3f2e24",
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
  nextEventCard: {
    backgroundColor: "#fffaf4",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#eadfce",
    marginBottom: 14,
  },
  nextEventLabel: {
    color: "#8a5b2b",
    fontWeight: "700",
    fontSize: 12,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  nextEventTitle: {
    color: "#3f2e24",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  nextEventMeta: {
    color: "#6f6257",
    fontWeight: "600",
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
  legendRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 10,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: "#b4642d",
  },
  legendText: {
    color: "#7a6b60",
    fontSize: 12,
    fontWeight: "600",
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
  dayCellHasEvents: {
    backgroundColor: "#f4ddc5",
    borderWidth: 1,
    borderColor: "#d3a679",
  },
  dayCellSelected: {
    backgroundColor: "#6f4e37",
    borderWidth: 0,
  },
  dayNumber: {
    color: "#4b372b",
    fontWeight: "700",
  },
  dayNumberHasEvents: {
    color: "#7a3e16",
  },
  dayNumberMuted: {
    color: "#b2a395",
  },
  dayNumberSelected: {
    color: "#fff",
  },
  eventDot: {
    marginTop: 4,
    borderRadius: 999,
    width: 8,
    height: 8,
    backgroundColor: "#b4642d",
  },
  eventDotSelected: {
    backgroundColor: "#fff3e8",
  },
  eventLabel: {
    marginTop: 4,
    color: "#7a3e16",
    fontSize: 10,
    fontWeight: "700",
    textAlign: "center",
    paddingHorizontal: 3,
  },
  eventLabelSelected: {
    color: "#fff3e8",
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
  selectedEventsList: {
    marginTop: 14,
  },
  inlineEmptyState: {
    marginTop: 14,
    paddingTop: 6,
  },
  error: {
    color: "#a94438",
    marginBottom: 12,
  },
});
