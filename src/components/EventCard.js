import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  addMonths,
  addWeeks,
  calculateShowDayTimeline,
  formatDate,
  getNextMonthlyDueDateFromDay,
  parseEventNotes,
} from "../utils/dateHelpers";

function formatTimeOnly(dateString) {
  if (!dateString) {
    return "";
  }

  return new Date(dateString).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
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

export default function EventCard({
  event,
  onEdit,
  onDelete,
  onPress,
  showDate = false,
  hideTitle = false,
}) {
  const { displayNotes, intervalWeeks, intervalMonths } = parseEventNotes(event.notes);
  let dueDate = null;
  const boardAmount = event.type === "board" ? displayNotes : "";
  const showTimeline =
    event.type === "horse_show"
      ? calculateShowDayTimeline({
          showTime: event.showTime || event.date,
          driveMinutes: Number(event.driveTimeMinutes || 0),
          tackUpMinutes: Number(event.tackUpMinutes || 0),
          warmUpMinutes: Number(event.warmupMinutes || 0),
          bufferMinutes: Number(event.bufferMinutes || 0),
        })
      : null;

  if (event.type === "farrier" && intervalWeeks && event.date) {
    dueDate = addWeeks(event.date, intervalWeeks);
  }

  if (event.type === "deworming" && intervalMonths && event.date) {
    dueDate = addMonths(event.date, intervalMonths);
  }

  if (event.type === "vaccination" && intervalMonths && event.date) {
    dueDate = addMonths(event.date, intervalMonths);
  }

  if (event.type === "board" && event.date) {
    dueDate = getNextMonthlyDueDateFromDay(new Date(event.date).getDate());
  }

  const CardWrapper = onPress ? Pressable : View;
  const horseLabel = getHorseLabel(event);

  return (
    <CardWrapper style={styles.card} onPress={onPress}>
      {!hideTitle ? <Text style={styles.title}>{event.title || event.type}</Text> : null}
      {horseLabel ? <Text style={styles.horseLabel}>{horseLabel}</Text> : null}
      {showDate && event.type !== "board" ? (
        <Text style={styles.eventDate}>
          {event.type === "lesson"
            ? `Lesson at ${formatTimeOnly(event.date)}`
            : `Date: ${formatDate(event.date)}`}
        </Text>
      ) : null}
      {event.type === "farrier" && intervalWeeks ? (
        <Text style={styles.metaText}>Farrier interval: {intervalWeeks} weeks</Text>
      ) : null}
      {dueDate ? <Text style={styles.dueDate}>Due: {formatDate(dueDate)}</Text> : null}
      {event.type === "board" ? (
        <Text style={styles.boardAmount}>{boardAmount || "No board amount added."}</Text>
      ) : event.type === "horse_show" ? (
        <View style={styles.timelineBlock}>
          {showTimeline?.leaveBarnTime ? (
            <Text style={styles.timelineText}>Leave barn: {formatTimeOnly(showTimeline.leaveBarnTime)}</Text>
          ) : null}
          {showTimeline?.arrivalTime ? (
            <Text style={styles.timelineText}>Arrive at show: {formatTimeOnly(showTimeline.arrivalTime)}</Text>
          ) : null}
          {showTimeline?.tackUpStart ? (
            <Text style={styles.timelineText}>Start tack up: {formatTimeOnly(showTimeline.tackUpStart)}</Text>
          ) : null}
          {showTimeline?.warmUpStart ? (
            <Text style={styles.timelineText}>Start warm up: {formatTimeOnly(showTimeline.warmUpStart)}</Text>
          ) : null}
          {showTimeline?.showTime ? (
            <Text style={styles.timelineText}>Show time: {formatTimeOnly(showTimeline.showTime)}</Text>
          ) : null}
        </View>
      ) : event.type === "lesson" ? (
        displayNotes ? <Text style={styles.notes}>{displayNotes}</Text> : null
      ) : (
        <Text style={styles.notes}>{displayNotes || "No notes added."}</Text>
      )}
      {(onEdit || onDelete) ? (
        <View style={styles.actions}>
          {onEdit ? (
            <Pressable style={styles.editButton} onPress={onEdit}>
              <Text style={styles.editButtonText}>Edit</Text>
            </Pressable>
          ) : null}
          {onDelete ? (
            <Pressable style={styles.deleteButton} onPress={onDelete}>
              <Text style={styles.deleteButtonText}>Delete</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </CardWrapper>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e7dccb",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#3e2f28",
    marginBottom: 4,
  },
  eventDate: {
    color: "#6f6257",
    fontWeight: "600",
    marginBottom: 2,
  },
  horseLabel: {
    color: "#6f6257",
    fontWeight: "700",
    marginBottom: 4,
  },
  metaText: {
    color: "#6f6257",
    marginBottom: 2,
  },
  notes: {
    color: "#5d5047",
    marginTop: 4,
    lineHeight: 20,
  },
  timelineBlock: {
    marginTop: 4,
  },
  timelineText: {
    color: "#5d5047",
    lineHeight: 20,
    marginBottom: 2,
  },
  dueDate: {
    color: "#8a5b2b",
    fontWeight: "700",
    marginTop: 2,
    marginBottom: 2,
  },
  boardAmount: {
    color: "#3e2f28",
    fontWeight: "700",
    marginTop: 4,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  editButton: {
    alignSelf: "flex-start",
    backgroundColor: "#efe5d6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  editButtonText: {
    color: "#5d4a3f",
    fontWeight: "700",
    fontSize: 12,
  },
  deleteButton: {
    alignSelf: "flex-start",
    backgroundColor: "#a94438",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },
});
