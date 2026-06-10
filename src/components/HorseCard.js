import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatDate } from "../utils/dateHelpers";

export default function HorseCard({ horse, onOpenDates, nextEvent }) {
  const content = (
    <>
      <Text style={styles.title}>{horse.name}</Text>
      <Text style={styles.meta}>Age: {horse.age || "N/A"}</Text>
      <Text style={styles.eventLabel}>Next event</Text>
      <Text style={styles.eventValue}>
        {nextEvent?.label || "No upcoming events"}
      </Text>
      {nextEvent?.date ? (
        <Text style={styles.eventDate}>{formatDate(nextEvent.date)}</Text>
      ) : null}
    </>
  );

  if (onOpenDates) {
    return (
      <Pressable
        style={({ pressed }) => [
          styles.card,
          pressed ? styles.cardPressed : null,
        ]}
        onPress={onOpenDates}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View style={styles.card}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fffaf4",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#eadfce",
  },
  cardPressed: {
    opacity: 0.88,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#3f2e24",
    marginBottom: 6,
  },
  meta: {
    fontSize: 14,
    color: "#6a574c",
    marginBottom: 8,
  },
  eventLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#8a7767",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  eventValue: {
    fontSize: 14,
    color: "#5c4d44",
    lineHeight: 20,
    fontWeight: "600",
  },
  eventDate: {
    fontSize: 13,
    color: "#6a574c",
    marginTop: 4,
  },
});
