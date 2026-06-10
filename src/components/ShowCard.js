import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatDateTime } from "../utils/dateHelpers";

export default function ShowCard({ show, onPress }) {
  const Wrapper = onPress ? Pressable : View;
  const horseLabel =
    show.horse?.name ||
    show.horseName ||
    (typeof show.horseId === "object" ? show.horseId?.name || show.horseId?._id : show.horseId) ||
    "Horse TBD";
  const riderLabel =
    show.rider?.name ||
    show.riderName ||
    (typeof show.riderId === "object" ? show.riderId?.name || show.riderId?._id : show.riderId) ||
    "Rider TBD";

  return (
    <Wrapper style={styles.card} onPress={onPress}>
      <Text style={styles.title}>{show.showName || "Horse Show"}</Text>
      <Text style={styles.meta}>
        {show.className || "Class TBD"} · Ring {show.ring || "TBD"}
      </Text>
      <Text style={styles.meta}>{horseLabel} · {riderLabel}</Text>
      <Text style={styles.meta}>{formatDateTime(show.showTime || show.date)}</Text>
      <Text style={styles.notes}>{show.notes || "No notes added."}</Text>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fffaf4",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e9dece",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#3e2f28",
    marginBottom: 4,
  },
  meta: {
    color: "#6c6057",
    fontSize: 13,
    marginBottom: 3,
  },
  notes: {
    color: "#5d5047",
    marginTop: 6,
    lineHeight: 20,
  },
});
