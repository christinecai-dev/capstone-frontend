import React, { useEffect, useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import AccessDenied from "../components/AccessDenied";
import FormOptionSelector from "../components/FormOptionSelector";
import Loading from "../components/Loading";
import { useAuth } from "../context/AuthContext";
import { eventsApi, horsesApi } from "../services/api";
import {
  addMonths,
  addWeeks,
  buildEventNotes,
  formatDate,
  formatDateTime,
  getNextMonthlyDueDateFromDay,
  parseEventNotes,
} from "../utils/dateHelpers";

function formatOrdinalDay(day) {
  const value = Number(day);

  if (!value) {
    return "";
  }

  const remainderTen = value % 10;
  const remainderHundred = value % 100;

  if (remainderTen === 1 && remainderHundred !== 11) {
    return `${value}st`;
  }

  if (remainderTen === 2 && remainderHundred !== 12) {
    return `${value}nd`;
  }

  if (remainderTen === 3 && remainderHundred !== 13) {
    return `${value}rd`;
  }

  return `${value}th`;
}

function createLessonRow(dateTime = "") {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    dateTime,
  };
}

function normalizeLessonDateTime(dateTimeValue) {
  if (!dateTimeValue) {
    return "";
  }

  const date = new Date(dateTimeValue);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString();
}

export default function AddEventScreen({ navigation, route }) {
  const { user } = useAuth();
  const preselectedHorseId = route.params?.horseId || "";
  const preselectedHorseName = route.params?.horseName || "";
  const existingEvent = route.params?.event;
  const isEditMode = Boolean(existingEvent?._id);
  const selectedDate = route.params?.selectedDate || "";
  const existingEventNotes = parseEventNotes(existingEvent?.notes);
  const lockHorseSelection = Boolean(preselectedHorseId);
  const [horses, setHorses] = useState([]);
  const [form, setForm] = useState({
    horseId: existingEvent?.horseId?._id || existingEvent?.horseId || preselectedHorseId,
    type: existingEvent?.type || "farrier",
    date: existingEvent?.date || selectedDate,
    notes: existingEventNotes.displayNotes || "",
    intervalWeeks: existingEventNotes.intervalWeeks ? String(existingEventNotes.intervalWeeks) : "6",
    intervalMonths: existingEventNotes.intervalMonths ? String(existingEventNotes.intervalMonths) : "6",
    boardDay: existingEvent?.date ? String(new Date(existingEvent.date).getDate()) : "1",
  });
  const [lessonRows, setLessonRows] = useState([
    createLessonRow(existingEvent?.type === "lesson" ? existingEvent?.date : selectedDate),
  ]);
  const [loading, setLoading] = useState(false);
  const [isLoadingHorses, setIsLoadingHorses] = useState(true);
  const [error, setError] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [lessonPickerRowId, setLessonPickerRowId] = useState(null);
  const [lessonPickerStep, setLessonPickerStep] = useState("date");
  const [showLessonPicker, setShowLessonPicker] = useState(false);

  useEffect(() => {
    loadHorses();
  }, []);

  const loadHorses = async () => {
    try {
      setIsLoadingHorses(true);
      const response = await horsesApi.getAll();
      const horseList = response.data || [];
      setHorses(horseList);
      if (horseList.length && !form.horseId) {
        setForm((current) => ({ ...current, horseId: horseList[0]._id }));
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load horses.");
    } finally {
      setIsLoadingHorses(false);
    }
  };

  const handleChange = (key, value) => {
    if (key === "notes" && form.type === "board") {
      const normalizedValue = value.replace(/[^0-9.]/g, "");
      setForm((current) => ({
        ...current,
        [key]: normalizedValue ? `$${normalizedValue}` : "",
      }));
      return;
    }

    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleDateChange = (_, selectedDate) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }

    if (!selectedDate) {
      return;
    }

    const isoDate = new Date(selectedDate);
    isoDate.setHours(12, 0, 0, 0);
    handleChange("date", isoDate.toISOString());
  };

  const handleLessonRowChange = (rowId, key, value) => {
    setLessonRows((current) =>
      current.map((row) => (row.id === rowId ? { ...row, [key]: value } : row))
    );
  };

  const handleAddLessonRow = () => {
    setLessonRows((current) => [...current, createLessonRow()]);
  };

  const handleRemoveLessonRow = (rowId) => {
    setLessonRows((current) => (current.length === 1 ? current : current.filter((row) => row.id !== rowId)));
  };

  const openLessonDateTimePicker = (rowId) => {
    setLessonPickerRowId(rowId);
    setLessonPickerStep("date");
    setShowLessonPicker(true);
  };

  const handleLessonDateTimeChange = (_, selectedValue) => {
    if (!lessonPickerRowId) {
      return;
    }

    if (!selectedValue) {
      if (Platform.OS === "android") {
        setShowLessonPicker(false);
        setLessonPickerRowId(null);
        setLessonPickerStep("date");
      }
      return;
    }

    const currentRow = lessonRows.find((row) => row.id === lessonPickerRowId);
    const nextDate = currentRow?.dateTime ? new Date(currentRow.dateTime) : new Date();

    if (lessonPickerStep === "date") {
      nextDate.setFullYear(selectedValue.getFullYear(), selectedValue.getMonth(), selectedValue.getDate());
      if (!currentRow?.dateTime) {
        nextDate.setHours(12, 0, 0, 0);
      }
      handleLessonRowChange(lessonPickerRowId, "dateTime", nextDate.toISOString());

      if (Platform.OS === "android") {
        setShowLessonPicker(false);
        setTimeout(() => {
          setLessonPickerStep("time");
          setShowLessonPicker(true);
        }, 0);
      }
      return;
    }

    nextDate.setHours(selectedValue.getHours(), selectedValue.getMinutes(), 0, 0);
    handleLessonRowChange(lessonPickerRowId, "dateTime", nextDate.toISOString());
    setShowLessonPicker(false);
    setLessonPickerRowId(null);
    setLessonPickerStep("date");
  };

  const handleEventTypeSelect = (value) => {
    if (value === "horse_show") {
      navigation.navigate("AddShow", {
        horseId: form.horseId,
        horseName: preselectedHorseName,
        selectedDate: form.date || selectedDate,
      });
      return;
    }

    setForm((current) => ({
      ...current,
      type: value,
      intervalWeeks: value === "farrier" ? current.intervalWeeks || "6" : "",
      intervalMonths:
        value === "deworming" || value === "vaccination"
          ? current.intervalMonths || "6"
          : "",
    }));
  };

  const handleSubmit = async () => {
    if (!form.horseId || (form.type !== "board" && form.type !== "lesson" && !form.date)) {
      setError("Horse and date are required.");
      return;
    }

    const hasIncompleteLessonRows = lessonRows.some((row) => !normalizeLessonDateTime(row.dateTime));
    const normalizedLessonRows = lessonRows
      .map((row) => ({
        ...row,
        dateTime: normalizeLessonDateTime(row.dateTime),
      }))
      .filter((row) => row.dateTime);

    if (form.type === "lesson" && !normalizedLessonRows.length) {
      setError("Add at least one lesson date.");
      return;
    }

    if (form.type === "lesson" && hasIncompleteLessonRows) {
      setError("Each lesson row needs a date and time.");
      return;
    }

    if (form.type === "farrier" && !form.intervalWeeks) {
      setError("Choose a farrier interval in weeks.");
      return;
    }

    if ((form.type === "deworming" || form.type === "vaccination") && !form.intervalMonths) {
      setError(
        form.type === "vaccination"
          ? "Choose a vaccination interval in months."
          : "Choose a deworming interval in months."
      );
      return;
    }

    if (form.type === "board" && !form.boardDay) {
      setError("Choose a board due day.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const boardDueDate =
        form.type === "board" ? getNextMonthlyDueDateFromDay(Number(form.boardDay)) : null;
      const payload = {
        horseId: form.horseId,
        type: form.type,
        date: form.type === "board" ? boardDueDate : form.date,
        notes: buildEventNotes(form.notes, {
          intervalWeeks: form.type === "farrier" ? Number(form.intervalWeeks) : null,
          intervalMonths:
            form.type === "deworming" || form.type === "vaccination"
              ? Number(form.intervalMonths)
              : null,
        }),
        title: eventTypeOptions.find((option) => option.value === form.type)?.label || form.type,
      };

      if (form.type === "lesson" && !existingEvent?._id) {
        await Promise.all(
          normalizedLessonRows.map((row) =>
            eventsApi.create({
              ...payload,
              date: row.dateTime,
            })
          )
        );
      } else if (form.type === "lesson" && existingEvent?._id) {
        const [firstLessonRow, ...additionalLessonRows] = normalizedLessonRows;

        await eventsApi.update(existingEvent._id, {
          ...payload,
          date: firstLessonRow.dateTime,
        });

        if (additionalLessonRows.length) {
          await Promise.all(
            additionalLessonRows.map((row) =>
              eventsApi.create({
                ...payload,
                date: row.dateTime,
              })
            )
          );
        }
      } else if (existingEvent?._id) {
        await eventsApi.update(existingEvent._id, {
          ...payload,
          date: payload.date,
        });
      } else {
        await eventsApi.create(payload);
      }
      navigation.goBack();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save event.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    if (!existingEvent?._id) {
      return;
    }

    Alert.alert("Delete this date?", "", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setLoading(true);
            await eventsApi.remove(existingEvent._id);
            navigation.goBack();
          } catch (requestError) {
            setError(requestError.response?.data?.message || "Could not delete important date.");
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  if (user?.role !== "owner") {
    return <AccessDenied message="Only owners can add important horse dates." />;
  }

  if (isLoadingHorses) {
    return <Loading message="Loading your horses..." />;
  }

  if (!horses.length) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>Record horse information first</Text>
        <Text style={styles.emptyText}>
          Before adding important dates and notes, save a horse profile so this record can be linked to the right horse.
        </Text>
        <Pressable
          style={styles.button}
          onPress={() => navigation.getParent()?.getParent()?.navigate("Horses", { screen: "AddHorse" })}
        >
          <Text style={styles.buttonText}>Add Horse First</Text>
        </Pressable>
      </View>
    );
  }

  const horseOptions = horses.map((horse) => ({
    value: horse._id,
    label: horse.name,
  }));
  const eventTypeOptions = [
    { value: "farrier", label: "Farrier" },
    { value: "deworming", label: "Deworming" },
    { value: "vaccination", label: "Vaccination" },
    { value: "vet", label: "Vet" },
    { value: "board", label: "Board" },
    { value: "lesson", label: "Lesson" },
    { value: "horse_show", label: "Horse Show" },
  ];
  const farrierIntervalOptions = [
    { value: "4", label: "4 weeks" },
    { value: "5", label: "5 weeks" },
    { value: "6", label: "6 weeks" },
    { value: "7", label: "7 weeks" },
    { value: "8", label: "8 weeks" },
  ];
  const dewormingIntervalOptions = [
    { value: "3", label: "3 months" },
    { value: "4", label: "4 months" },
    { value: "5", label: "5 months" },
    { value: "6", label: "6 months" },
    { value: "7", label: "7 months" },
    { value: "8", label: "8 months" },
    { value: "12", label: "12 months" },
  ];
  const boardDayOptions = Array.from({ length: 31 }, (_, index) => {
    const day = String(index + 1);

    return {
      value: day,
      label: formatOrdinalDay(day),
    };
  });
  const nextFarrierDueDate =
    form.type === "farrier" && form.date && form.intervalWeeks
      ? addWeeks(form.date, Number(form.intervalWeeks))
      : null;
  const nextDewormingDueDate =
    form.type === "deworming" && form.date && form.intervalMonths
      ? addMonths(form.date, Number(form.intervalMonths))
      : null;
  const nextVaccinationDueDate =
    form.type === "vaccination" && form.date && form.intervalMonths
      ? addMonths(form.date, Number(form.intervalMonths))
      : null;
  const nextBoardDueDate =
    form.type === "board" && form.boardDay ? getNextMonthlyDueDateFromDay(Number(form.boardDay)) : null;
  const activeLessonPickerRow = lessonRows.find((row) => row.id === lessonPickerRowId);
  const detailsFieldLabel =
    form.type === "deworming"
      ? "Type of Dewormer"
      : form.type === "vaccination"
        ? "Type of Vaccination"
        : form.type === "vet"
          ? "What Is It About?"
          : form.type === "board"
            ? "Board Amount"
        : "Notes";
  const detailsFieldPlaceholder =
    form.type === "deworming"
      ? "Example: Ivermectin"
      : form.type === "vaccination"
        ? "Example: Rabies"
        : form.type === "vet"
          ? "Example: Lameness check"
          : form.type === "board"
            ? "Example: $850"
        : "Notes";
  const showDetailsField = form.type !== "lesson";

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {preselectedHorseName ? <Text style={styles.helperText}>Recording an important date for {preselectedHorseName}.</Text> : null}
      {!isEditMode ? (
        <>
          {lockHorseSelection ? (
            <View style={styles.lockedHorseCard}>
              <Text style={styles.lockedHorseLabel}>Horse</Text>
              <Text style={styles.lockedHorseValue}>{preselectedHorseName || "Selected horse"}</Text>
            </View>
          ) : (
            <FormOptionSelector
              label="Horse"
              options={horseOptions}
              selectedValue={form.horseId}
              onSelect={(value) => handleChange("horseId", value)}
              emptyMessage="Add a horse first to record an important date."
            />
          )}
          <FormOptionSelector
            label="Event Type"
            options={eventTypeOptions}
            selectedValue={form.type}
            onSelect={handleEventTypeSelect}
          />
        </>
      ) : null}
      {form.type === "lesson" ? (
        <>
          <Text style={styles.fieldLabel}>Lesson Dates and Times</Text>
          {lessonRows.map((row, index) => (
            <View key={row.id} style={styles.rowCard}>
              <View style={styles.rowHeader}>
                <Text style={styles.rowTitle}>Row {index + 1}</Text>
                {lessonRows.length > 1 ? (
                  <Pressable onPress={() => handleRemoveLessonRow(row.id)}>
                    <Text style={styles.removeText}>Remove</Text>
                  </Pressable>
                ) : null}
              </View>
              <Pressable
                style={styles.dateField}
                onPress={() => openLessonDateTimePicker(row.id)}
              >
                <Text
                  style={[
                    styles.dateFieldText,
                    !row.dateTime && styles.dateFieldPlaceholder,
                  ]}
                >
                  {row.dateTime ? formatDateTime(row.dateTime) : "Tap to choose date and time"}
                </Text>
              </Pressable>
            </View>
          ))}
          {!isEditMode ? (
            <Pressable style={styles.secondaryButton} onPress={handleAddLessonRow}>
              <Text style={styles.secondaryButtonText}>Add Another Date and Time</Text>
            </Pressable>
          ) : null}
          {lessonPickerRowId && showLessonPicker ? (
            <>
              <DateTimePicker
                key={`${lessonPickerRowId}-${lessonPickerStep}`}
                value={activeLessonPickerRow?.dateTime ? new Date(activeLessonPickerRow.dateTime) : new Date()}
                mode={lessonPickerStep}
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={handleLessonDateTimeChange}
              />
              {Platform.OS === "ios" ? (
                <View style={styles.lessonPickerActions}>
                  {lessonPickerStep === "date" ? (
                    <Pressable
                      style={styles.secondaryButton}
                      onPress={() => setLessonPickerStep("time")}
                    >
                      <Text style={styles.secondaryButtonText}>Next: Time</Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={() => {
                      setShowLessonPicker(false);
                      setLessonPickerRowId(null);
                      setLessonPickerStep("date");
                    }}
                  >
                    <Text style={styles.secondaryButtonText}>Done</Text>
                  </Pressable>
                </View>
              ) : null}
            </>
          ) : null}
        </>
      ) : null}
      {form.type === "board" && !isEditMode ? (
        <FormOptionSelector
          label="Board Due Day"
          options={boardDayOptions}
          selectedValue={form.boardDay}
          onSelect={(value) => handleChange("boardDay", value)}
        />
      ) : form.type !== "lesson" ? (
        <>
          <Text style={styles.fieldLabel}>
            {form.type === "farrier"
              ? "Last Farrier Appointment Date"
              : form.type === "deworming"
                ? "Deworming Date"
                : form.type === "vaccination"
                  ? "Vaccination Date"
                  : form.type === "vet"
                    ? "Vet Date"
                    : form.type === "horse_show"
                      ? "Horse Show Date"
                      : "Important Date"}
          </Text>
          <Pressable style={styles.dateField} onPress={() => setShowDatePicker(true)}>
            <Text style={[styles.dateFieldText, !form.date && styles.dateFieldPlaceholder]}>
              {form.date ? formatDate(form.date) : "Tap to choose a date"}
            </Text>
          </Pressable>
          {showDatePicker ? (
            <DateTimePicker
              value={form.date ? new Date(form.date) : new Date()}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={handleDateChange}
            />
          ) : null}
          {showDatePicker && Platform.OS === "ios" ? (
            <Pressable style={styles.doneButton} onPress={() => setShowDatePicker(false)}>
              <Text style={styles.doneButtonText}>Done</Text>
            </Pressable>
          ) : null}
        </>
      ) : null}
      {form.type === "farrier" && !isEditMode ? (
        <>
          <FormOptionSelector
            label="Farrier Interval"
            options={farrierIntervalOptions}
            selectedValue={form.intervalWeeks}
            onSelect={(value) => handleChange("intervalWeeks", value)}
          />
        </>
      ) : null}
      {form.type === "deworming" && !isEditMode ? (
        <>
          <FormOptionSelector
            label="Deworming Interval"
            options={dewormingIntervalOptions}
            selectedValue={form.intervalMonths}
            onSelect={(value) => handleChange("intervalMonths", value)}
          />
        </>
      ) : null}
      {form.type === "vaccination" && !isEditMode ? (
        <>
          <FormOptionSelector
            label="Vaccination Interval"
            options={dewormingIntervalOptions}
            selectedValue={form.intervalMonths}
            onSelect={(value) => handleChange("intervalMonths", value)}
          />
        </>
      ) : null}
      {form.type === "farrier" && nextFarrierDueDate ? (
        <View style={styles.previewCard}>
          <Text style={styles.previewLabel}>Next farrier due</Text>
          <Text style={styles.previewValue}>{formatDate(nextFarrierDueDate)}</Text>
        </View>
      ) : null}
      {form.type === "deworming" && nextDewormingDueDate ? (
        <View style={styles.previewCard}>
          <Text style={styles.previewLabel}>Next deworming due</Text>
          <Text style={styles.previewValue}>{formatDate(nextDewormingDueDate)}</Text>
        </View>
      ) : null}
      {form.type === "vaccination" && nextVaccinationDueDate ? (
        <View style={styles.previewCard}>
          <Text style={styles.previewLabel}>Next vaccination due</Text>
          <Text style={styles.previewValue}>{formatDate(nextVaccinationDueDate)}</Text>
        </View>
      ) : null}
      {form.type === "board" ? (
        <View style={styles.previewCard}>
          <Text style={styles.previewLabel}>Next board due</Text>
          <Text style={styles.previewValue}>
            {nextBoardDueDate ? formatDate(nextBoardDueDate) : "Choose a due day"}
          </Text>
        </View>
      ) : null}
      {showDetailsField && !isEditMode ? (
        <>
          <Text style={styles.fieldLabel}>{detailsFieldLabel}</Text>
          <TextInput
            style={[styles.input, form.type !== "board" && styles.textArea]}
            value={form.notes}
            onChangeText={(value) => handleChange("notes", value)}
            placeholder={detailsFieldPlaceholder}
            multiline={form.type !== "board"}
          />
        </>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable style={styles.button} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? "Saving..." : existingEvent ? "Update Event" : "Add Event"}</Text>
      </Pressable>
      {existingEvent ? (
        <Pressable style={styles.deleteAction} onPress={handleDelete} disabled={loading}>
          <Text style={styles.deleteActionText}>Delete Event</Text>
        </Pressable>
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
  fieldLabel: {
    color: "#4f3e34",
    fontWeight: "700",
    marginBottom: 6,
  },
  dateField: {
    backgroundColor: "#fffaf4",
    borderWidth: 1,
    borderColor: "#ddcfbd",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  dateFieldText: {
    color: "#4b372b",
    fontSize: 16,
  },
  dateFieldPlaceholder: {
    color: "#8f8278",
  },
  doneButton: {
    alignSelf: "flex-end",
    marginBottom: 12,
  },
  doneButtonText: {
    color: "#6f4e37",
    fontWeight: "700",
  },
  previewCard: {
    backgroundColor: "#fff4e6",
    borderWidth: 1,
    borderColor: "#ead0a5",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  previewLabel: {
    color: "#8a6a52",
    fontWeight: "700",
    marginBottom: 4,
  },
  previewValue: {
    color: "#4b372b",
    fontSize: 16,
    fontWeight: "700",
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: "top",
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
  lessonPickerActions: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  helperText: {
    color: "#6f6257",
    marginBottom: 12,
    lineHeight: 20,
  },
  lockedHorseCard: {
    backgroundColor: "#fffaf4",
    borderWidth: 1,
    borderColor: "#ddcfbd",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  lockedHorseLabel: {
    color: "#8a6a52",
    fontWeight: "700",
    marginBottom: 4,
  },
  lockedHorseValue: {
    color: "#4b372b",
    fontSize: 16,
    fontWeight: "600",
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
  error: {
    color: "#a94438",
    marginBottom: 12,
  },
  deleteAction: {
    marginTop: 12,
    alignItems: "center",
    paddingVertical: 12,
  },
  deleteActionText: {
    color: "#a94438",
    fontWeight: "700",
  },
  emptyState: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    backgroundColor: "#f8f3eb",
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#4b372b",
    marginBottom: 10,
  },
  emptyText: {
    color: "#6f6257",
    lineHeight: 22,
    marginBottom: 18,
  },
});
