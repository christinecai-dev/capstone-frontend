import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import AccessDenied from "../components/AccessDenied";
import { useAuth } from "../context/AuthContext";
import { lessonsApi } from "../services/api";
import { formatDate } from "../utils/dateHelpers";

function createLessonRow(date = "", time = "") {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date,
    time,
  };
}

export default function AddLessonScreen({ navigation, route }) {
  const { user } = useAuth();
  const existingLesson = route.params?.lesson;
  const selectedDate = route.params?.selectedDate || "";
  const [form, setForm] = useState({
    horseId: existingLesson?.horseId || existingLesson?.horse?._id || existingLesson?.horse || "",
    trainerId:
      existingLesson?.trainerId ||
      existingLesson?.trainer?._id ||
      (user?.role === "trainer" ? user?._id : ""),
    studentId:
      existingLesson?.studentId ||
      existingLesson?.student?._id ||
      "",
    date: existingLesson?.date || existingLesson?.dateTime || selectedDate,
    time: existingLesson?.time || "",
    location: existingLesson?.location || "",
    notes: existingLesson?.notes || "",
  });
  const [lessonRows, setLessonRows] = useState([
    createLessonRow(existingLesson?.date || existingLesson?.dateTime || selectedDate, existingLesson?.time || ""),
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleRowChange = (rowId, key, value) => {
    setLessonRows((current) =>
      current.map((row) => (row.id === rowId ? { ...row, [key]: value } : row))
    );
  };

  const handleAddRow = () => {
    setLessonRows((current) => [...current, createLessonRow()]);
  };

  const handleRemoveRow = (rowId) => {
    setLessonRows((current) => (current.length === 1 ? current : current.filter((row) => row.id !== rowId)));
  };

  const handleSubmit = async () => {
    const normalizedRows = lessonRows
      .map((row) => ({
        ...row,
        date: row.date.trim(),
        time: row.time.trim(),
      }))
      .filter((row) => row.date);

    if (!form.horseId || !form.trainerId || !form.studentId || !normalizedRows.length) {
      setError("Horse, trainer, rider/client, and date are required.");
      return;
    }

    if (normalizedRows.some((row) => !row.time)) {
      setError("Each lesson row needs both a date and a time.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      if (existingLesson?._id) {
        await lessonsApi.update(existingLesson._id, {
          ...form,
          date: normalizedRows[0].date,
          time: normalizedRows[0].time,
        });
      } else {
        await Promise.all(
          normalizedRows.map((row) =>
            lessonsApi.create({
              ...form,
              date: row.date,
              time: row.time,
            })
          )
        );
      }

      navigation.goBack();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save lesson.");
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== "trainer") {
    return <AccessDenied message="Only trainers can manage lessons." />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {selectedDate && !existingLesson ? (
        <Text style={styles.helper}>Adding a lesson on {formatDate(selectedDate)}.</Text>
      ) : null}
      <TextInput style={styles.input} placeholder="Horse ID" value={form.horseId} onChangeText={(value) => handleChange("horseId", value)} />
      <TextInput style={styles.input} placeholder="Trainer user ID" value={form.trainerId} onChangeText={(value) => handleChange("trainerId", value)} />
      <TextInput style={styles.input} placeholder="Rider or client user ID" value={form.studentId} onChangeText={(value) => handleChange("studentId", value)} />
      <Text style={styles.sectionLabel}>Lesson Dates and Times</Text>
      {lessonRows.map((row, index) => (
        <View key={row.id} style={styles.rowCard}>
          <View style={styles.rowHeader}>
            <Text style={styles.rowTitle}>Row {index + 1}</Text>
            {!existingLesson && lessonRows.length > 1 ? (
              <Pressable onPress={() => handleRemoveRow(row.id)}>
                <Text style={styles.removeText}>Remove</Text>
              </Pressable>
            ) : null}
          </View>
          <TextInput
            style={styles.input}
            placeholder="Date or ISO datetime"
            value={row.date}
            onChangeText={(value) => handleRowChange(row.id, "date", value)}
          />
          <TextInput
            style={styles.input}
            placeholder="Time"
            value={row.time}
            onChangeText={(value) => handleRowChange(row.id, "time", value)}
          />
        </View>
      ))}
      {!existingLesson ? (
        <Pressable style={styles.secondaryButton} onPress={handleAddRow}>
          <Text style={styles.secondaryButtonText}>Add Another Date and Time</Text>
        </Pressable>
      ) : null}
      <TextInput style={styles.input} placeholder="Location" value={form.location} onChangeText={(value) => handleChange("location", value)} />
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Notes"
        multiline
        value={form.notes}
        onChangeText={(value) => handleChange("notes", value)}
      />
      <Text style={styles.helper}>Use backend IDs for horse, trainer, and student/client fields.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable style={styles.button} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? "Saving..." : existingLesson ? "Update Lesson" : "Add Lessons"}</Text>
      </Pressable>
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
  input: {
    backgroundColor: "#fffaf4",
    borderWidth: 1,
    borderColor: "#ddcfbd",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  sectionLabel: {
    color: "#4f3e34",
    fontWeight: "700",
    marginBottom: 8,
  },
  rowCard: {
    backgroundColor: "#fdf8f1",
    borderWidth: 1,
    borderColor: "#eadfce",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  rowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  rowTitle: {
    color: "#4b372b",
    fontWeight: "700",
  },
  removeText: {
    color: "#a94438",
    fontWeight: "700",
    fontSize: 12,
  },
  secondaryButton: {
    alignSelf: "flex-start",
    backgroundColor: "#efe5d6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 12,
  },
  secondaryButtonText: {
    color: "#5d4a3f",
    fontWeight: "700",
    fontSize: 12,
  },
  button: {
    backgroundColor: "#6f4e37",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
  },
  helper: {
    color: "#7a6b60",
    marginBottom: 12,
  },
  error: {
    color: "#a94438",
    marginBottom: 12,
  },
});
