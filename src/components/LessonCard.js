import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatDateTime } from "../utils/dateHelpers";

export default function LessonCard({ lesson, onPress }) {
  const Wrapper = onPress ? Pressable : View;
  const horseLabel =
    lesson.horse?.name ||
    lesson.horseName ||
    (typeof lesson.horseId === "object" ? lesson.horseId?.name || lesson.horseId?._id : lesson.horseId) ||
    "Lesson";
  const trainerLabel =
    lesson.trainer?.name ||
    lesson.trainerName ||
    (typeof lesson.trainerId === "object" ? lesson.trainerId?.name || lesson.trainerId?._id : lesson.trainerId) ||
    "Trainer TBD";
  const riderLabel =
    lesson.student?.name ||
    lesson.studentName ||
    (typeof lesson.studentId === "object" ? lesson.studentId?.name || lesson.studentId?._id : lesson.studentId) ||
    "Rider TBD";

  return (
    <Wrapper style={styles.card} onPress={onPress}>
      <Text style={styles.title}>{horseLabel}</Text>
      <Text style={styles.meta}>{trainerLabel} · {riderLabel}</Text>
      <Text style={styles.meta}>{formatDateTime(lesson.date || lesson.dateTime)}</Text>
      <Text style={styles.meta}>{lesson.location || "Location TBD"}</Text>
      <Text style={styles.notes}>{lesson.notes || "No notes added."}</Text>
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
