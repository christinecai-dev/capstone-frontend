import React, { useCallback, useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import EventCard from "../components/EventCard";
import Loading from "../components/Loading";
import { horsesApi, showsApi, eventsApi } from "../services/api";

const EVENT_TYPE_ORDER = ["farrier", "deworming", "vaccination", "vet", "board", "lesson", "horse_show"];

function formatEventTypeLabel(type) {
  if (!type) {
    return "Other";
  }

  return type
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function HorseImportantDatesScreen({ navigation, route }) {
  const selectedHorse = route.params?.horse;
  const [horse, setHorse] = useState(selectedHorse);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setHorse(selectedHorse ?? null);
  }, [selectedHorse?._id, selectedHorse?.name, selectedHorse?.age, selectedHorse?.notes]);

  const loadHorseDates = useCallback(async () => {
    try {
      setError("");
      const selectedHorseId = String(selectedHorse?._id || "");
      const [eventsResponse, showsResponse, horsesResponse] = await Promise.all([
        eventsApi.getAll(),
        showsApi.getAll(),
        horsesApi.getAll(),
      ]);
      const allEvents = eventsResponse.data || [];
      const allShows = showsResponse.data || [];
      const allHorses = horsesResponse.data || [];
      const latestHorse =
        allHorses.find((currentHorse) => String(currentHorse._id || "") === selectedHorseId) || selectedHorse;

      setHorse(latestHorse);

      const filteredEvents = allEvents.filter((event) => {
        const rawHorseId = event.horseId || event.horse?._id || event.horse;
        const eventHorseId =
          rawHorseId && typeof rawHorseId === "object"
            ? String(rawHorseId._id || rawHorseId.id || "")
            : String(rawHorseId || "");

        return eventHorseId === selectedHorseId;
      });
      const normalizedShows = allShows
        .filter((show) => {
          const rawHorseId = show.horseId || show.horse?._id || show.horse;
          const showHorseId =
            rawHorseId && typeof rawHorseId === "object"
              ? String(rawHorseId._id || rawHorseId.id || "")
              : String(rawHorseId || "");

          return showHorseId === selectedHorseId;
        })
        .map((show) => ({
          ...show,
          type: "horse_show",
          date: show.showTime || show.date,
          title: show.showName || "Horse Show",
          notes: show.notes || "",
          _recordType: "show",
        }));

      setEvents([
        ...filteredEvents.map((event) => ({ ...event, _recordType: "event" })),
        ...normalizedShows,
      ]);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load important dates.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedHorse]);

  useEffect(() => {
    navigation.setOptions({ title: `${horse?.name || "Horse"} Dates` });
  }, [navigation, horse?.name]);

  useFocusEffect(
    useCallback(() => {
      loadHorseDates();
    }, [loadHorseDates])
  );

  if (loading) {
    return <Loading message="Loading important dates..." />;
  }

  const groupedEvents = events.reduce((groups, event) => {
    const key = event.type || "other";
    const current = groups[key] || [];
    current.push(event);
    groups[key] = current;
    return groups;
  }, {});
  const sectionTypes = Object.keys(groupedEvents).sort((left, right) => {
    const leftIndex = EVENT_TYPE_ORDER.indexOf(left);
    const rightIndex = EVENT_TYPE_ORDER.indexOf(right);

    if (leftIndex === -1 && rightIndex === -1) {
      return left.localeCompare(right);
    }

    if (leftIndex === -1) {
      return 1;
    }

    if (rightIndex === -1) {
      return -1;
    }

    return leftIndex - rightIndex;
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadHorseDates();
          }}
        />
      }
    >
      <View style={styles.headerCard}>
        <Text style={styles.title}>{horse?.name || "Horse"}</Text>
        <Text style={styles.meta}>Age: {horse?.age ?? "N/A"}</Text>
        <Text style={styles.notes}>{horse?.notes || "No horse notes added yet."}</Text>
        <Pressable
          style={styles.secondaryButton}
          onPress={() => navigation.navigate("AddHorse", { horse })}
        >
          <Text style={styles.secondaryButtonText}>Edit Horse Info</Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.button}
        onPress={() =>
          navigation.navigate("AddEvent", {
            horseId: horse?._id,
            horseName: horse?.name,
          })
        }
      >
        <Text style={styles.buttonText}>Add Event</Text>
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!sectionTypes.length && !error ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No important dates yet</Text>
          <Text style={styles.emptyText}>
            Add when {horse?.name || "this horse"} last had vaccinations, deworming, farrier work, or vet care.
          </Text>
        </View>
      ) : null}

      {sectionTypes.map((type) => (
        <View key={type} style={styles.section}>
          <Text style={styles.sectionTitle}>{formatEventTypeLabel(type)}</Text>
          {groupedEvents[type]
            .slice()
            .sort((left, right) => new Date(right.date) - new Date(left.date))
            .map((event) => (
              <EventCard
                key={event._id || `${event.title}-${event.date}`}
                event={event}
                showDate
                hideTitle
                onPress={() =>
                  navigation.navigate(
                    event._recordType === "show" ? "AddShow" : "AddEvent",
                    event._recordType === "show"
                      ? {
                          horseId: horse?._id,
                          horseName: horse?.name,
                          show: event,
                        }
                      : {
                          horseId: horse?._id,
                          horseName: horse?.name,
                          event,
                        }
                  )
                }
              />
            ))}
        </View>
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
  headerCard: {
    backgroundColor: "#fffaf4",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#eadfce",
    marginBottom: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#3f2e24",
    marginBottom: 6,
  },
  meta: {
    color: "#6f6257",
    marginBottom: 8,
  },
  notes: {
    color: "#5d5047",
    lineHeight: 21,
  },
  secondaryButton: {
    alignSelf: "flex-start",
    marginTop: 14,
    backgroundColor: "#e9dcc7",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  secondaryButtonText: {
    color: "#4b362a",
    fontWeight: "700",
    fontSize: 12,
  },
  button: {
    alignSelf: "flex-start",
    backgroundColor: "#6f4e37",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 14,
  },
  buttonText: {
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
  section: {
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#4f3e34",
    marginBottom: 10,
  },
  error: {
    color: "#a94438",
    marginBottom: 12,
  },
});
