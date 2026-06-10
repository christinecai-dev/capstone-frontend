import React, { useEffect, useMemo, useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import AccessDenied from "../components/AccessDenied";
import FormOptionSelector from "../components/FormOptionSelector";
import useSequentialDateTimePicker from "../hooks/useSequentialDateTimePicker";
import Loading from "../components/Loading";
import { useAuth } from "../context/AuthContext";
import { horsesApi, showsApi } from "../services/api";
import { calculateShowDayTimeline, formatDateTime } from "../utils/dateHelpers";

function normalizeHorseId(horse) {
  if (!horse) {
    return "";
  }

  if (typeof horse === "object") {
    return horse._id || horse.id || "";
  }

  return horse;
}

function normalizeDateTime(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString();
}

function getInitialFormState(existingShow, preselectedHorseId, selectedDate) {
  return {
    showName: existingShow?.showName || "",
    className: existingShow?.className || "",
    ring: existingShow?.ring || "",
    horseId: normalizeHorseId(existingShow?.horseId || existingShow?.horse) || preselectedHorseId,
    riderName: existingShow?.riderName || existingShow?.rider?.name || "",
    showTime: normalizeDateTime(existingShow?.showTime || existingShow?.date || selectedDate),
    driveTimeMinutes: existingShow?.driveTimeMinutes ? String(existingShow.driveTimeMinutes) : "45",
    tackUpMinutes: existingShow?.tackUpMinutes ? String(existingShow.tackUpMinutes) : "25",
    warmupMinutes: existingShow?.warmupMinutes ? String(existingShow.warmupMinutes) : "30",
    bufferMinutes: existingShow?.bufferMinutes ? String(existingShow.bufferMinutes) : "15",
    notes: existingShow?.notes || "",
  };
}

export default function AddShowScreen({ navigation, route }) {
  const { user } = useAuth();
  const existingShow = route.params?.show;
  const isEditMode = Boolean(existingShow?._id);
  const preselectedHorseId = route.params?.horseId || "";
  const preselectedHorseName = route.params?.horseName || "";
  const selectedDate = route.params?.selectedDate || "";
  const [horses, setHorses] = useState([]);
  const [horsesLoading, setHorsesLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(() => getInitialFormState(existingShow, preselectedHorseId, selectedDate));

  useEffect(() => {
    loadHorses();
  }, []);

  useEffect(() => {
    setForm(getInitialFormState(existingShow, preselectedHorseId, selectedDate));
  }, [existingShow?._id, existingShow?.showName, existingShow?.className, existingShow?.ring, existingShow?.horseId, existingShow?.horse, existingShow?.riderName, existingShow?.rider?.name, existingShow?.showTime, existingShow?.date, preselectedHorseId, selectedDate]);

  const loadHorses = async () => {
    try {
      setHorsesLoading(true);
      const response = await horsesApi.getAll();
      const horseList = response.data || [];
      setHorses(horseList);

      if (!form.horseId && horseList.length) {
        setForm((current) => ({
          ...current,
          horseId: horseList[0]._id,
        }));
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load horses.");
    } finally {
      setHorsesLoading(false);
    }
  };

  const handleChange = (key, value) => {
    const nextValue =
      key === "showTime"
        ? value instanceof Date
          ? value.toISOString()
          : normalizeDateTime(value) || value
        : value;

    setForm((current) => ({
      ...current,
      [key]: nextValue,
    }));
  };
  const dateTimePicker = useSequentialDateTimePicker({
    getValue: () => form.showTime,
    setValue: (value) => handleChange("showTime", value),
  });

  const timeline = useMemo(
    () =>
      calculateShowDayTimeline({
        showTime: form.showTime,
        driveMinutes: Number(form.driveTimeMinutes || 0),
        tackUpMinutes: Number(form.tackUpMinutes || 0),
        warmUpMinutes: Number(form.warmupMinutes || 0),
        bufferMinutes: Number(form.bufferMinutes || 0),
      }),
    [form.showTime, form.driveTimeMinutes, form.tackUpMinutes, form.warmupMinutes, form.bufferMinutes]
  );

  const handleSubmit = async () => {
    const normalizedRiderName = form.riderName.trim();

    if (!form.horseId || !form.showName || !form.showTime) {
      setError("Horse, show name, and show time are required.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const payload = {
        showName: form.showName,
        className: form.className,
        ring: form.ring,
        horseId: form.horseId,
        riderName: normalizedRiderName,
        showTime: normalizeDateTime(form.showTime),
        driveTimeMinutes: Number(form.driveTimeMinutes || 0),
        tackUpMinutes: Number(form.tackUpMinutes || 0),
        warmupMinutes: Number(form.warmupMinutes || 0),
        bufferMinutes: Number(form.bufferMinutes || 0),
        notes: form.notes,
      };

      if (existingShow?._id) {
        await showsApi.update(existingShow._id, payload);
      } else {
        await showsApi.create(payload);
      }

      navigation.goBack();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save show entry.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    if (!existingShow?._id) {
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
            await showsApi.remove(existingShow._id);
            navigation.goBack();
          } catch (requestError) {
            setError(requestError.response?.data?.message || "Could not delete show entry.");
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  if (user?.role !== "trainer" && user?.role !== "owner") {
    return <AccessDenied message="Only owners and trainers can manage show entries." />;
  }

  if (horsesLoading) {
    return <Loading message="Loading your horses..." />;
  }

  const horseOptions = horses.map((horse) => ({
    value: horse._id,
    label: horse.name,
  }));
  const lockHorseSelection = Boolean(preselectedHorseId);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{existingShow ? "Edit Show Plan" : "Show Plan"}</Text>
      <Text style={styles.subtitle}>
        Set the show time and enter each prep step in minutes. EquiSchedule will map out the full day.
      </Text>

      {preselectedHorseName && !existingShow ? (
        <Text style={styles.helper}>Creating a show plan for {preselectedHorseName}.</Text>
      ) : null}

      {lockHorseSelection ? (
        <View style={styles.lockedHorseCard}>
          <Text style={styles.lockedHorseLabel}>Horse</Text>
          <Text style={styles.lockedHorseValue}>{preselectedHorseName || form.horseId || "Selected horse"}</Text>
        </View>
      ) : (
        <FormOptionSelector
          label="Horse"
          options={horseOptions}
          selectedValue={form.horseId}
          onSelect={(value) => handleChange("horseId", value)}
          emptyMessage="Add a horse first to create a show plan."
        />
      )}

      <Text style={styles.fieldLabel}>Show Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Example: Thunderbird"
        value={form.showName}
        onChangeText={(value) => handleChange("showName", value)}
      />

      <Text style={styles.fieldLabel}>Class Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Optional"
        value={form.className}
        onChangeText={(value) => handleChange("className", value)}
      />

      <Text style={styles.fieldLabel}>Ring</Text>
      <TextInput
        style={styles.input}
        placeholder="Optional"
        value={form.ring}
        onChangeText={(value) => handleChange("ring", value)}
      />

      <Text style={styles.fieldLabel}>Rider Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter rider name"
        value={form.riderName}
        onChangeText={(value) => handleChange("riderName", value)}
      />

      <Text style={styles.fieldLabel}>Show Time</Text>
      <Pressable style={styles.dateField} onPress={dateTimePicker.openPicker}>
        <Text style={[styles.dateFieldText, !form.showTime && styles.dateFieldPlaceholder]}>
          {form.showTime ? formatDateTime(form.showTime) : "Tap to choose date and time"}
        </Text>
      </Pressable>
      {dateTimePicker.isVisible ? (
        <>
          <DateTimePicker
            value={form.showTime ? new Date(form.showTime) : new Date()}
            mode={dateTimePicker.step}
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={dateTimePicker.handleChange}
          />
          {Platform.OS === "ios" ? (
            <View style={styles.pickerActions}>
              <Pressable
                style={styles.secondaryButton}
                onPress={dateTimePicker.handleDone}
              >
                <Text style={styles.secondaryButtonText}>Done</Text>
              </Pressable>
            </View>
          ) : null}
        </>
      ) : null}

      <View style={styles.timingGrid}>
        <View style={styles.timingField}>
          <Text style={styles.fieldLabel}>Travel (minutes)</Text>
          <TextInput
            style={styles.input}
            placeholder="45"
            keyboardType="numeric"
            value={form.driveTimeMinutes}
            onChangeText={(value) => handleChange("driveTimeMinutes", value.replace(/[^0-9]/g, ""))}
          />
        </View>
        <View style={styles.timingField}>
          <Text style={styles.fieldLabel}>Tack Up (minutes)</Text>
          <TextInput
            style={styles.input}
            placeholder="25"
            keyboardType="numeric"
            value={form.tackUpMinutes}
            onChangeText={(value) => handleChange("tackUpMinutes", value.replace(/[^0-9]/g, ""))}
          />
        </View>
        <View style={styles.timingField}>
          <Text style={styles.fieldLabel}>Warm Up (minutes)</Text>
          <TextInput
            style={styles.input}
            placeholder="30"
            keyboardType="numeric"
            value={form.warmupMinutes}
            onChangeText={(value) => handleChange("warmupMinutes", value.replace(/[^0-9]/g, ""))}
          />
        </View>
        <View style={styles.timingField}>
          <Text style={styles.fieldLabel}>Buffer (minutes)</Text>
          <TextInput
            style={styles.input}
            placeholder="15"
            keyboardType="numeric"
            value={form.bufferMinutes}
            onChangeText={(value) => handleChange("bufferMinutes", value.replace(/[^0-9]/g, ""))}
          />
        </View>
      </View>

      <View style={styles.timelineCard}>
        <Text style={styles.timelineTitle}>Day Timeline</Text>
        {timeline ? (
          <>
            <Text style={styles.timelineText}>Leave barn: {formatDateTime(timeline.leaveBarnTime)}</Text>
            <Text style={styles.timelineText}>Arrive at show: {formatDateTime(timeline.arrivalTime)}</Text>
            <Text style={styles.timelineText}>Start tack up: {formatDateTime(timeline.tackUpStart)}</Text>
            <Text style={styles.timelineText}>Start warm up: {formatDateTime(timeline.warmUpStart)}</Text>
            <Text style={styles.timelineText}>Show time: {formatDateTime(timeline.showTime)}</Text>
          </>
        ) : (
          <>
            <Text style={styles.timelineHint}>Choose the show date and time first.</Text>
            <Text style={styles.timelineTextMuted}>Leave barn: --</Text>
            <Text style={styles.timelineTextMuted}>Arrive at show: --</Text>
            <Text style={styles.timelineTextMuted}>Start tack up: --</Text>
            <Text style={styles.timelineTextMuted}>Start warm up: --</Text>
            <Text style={styles.timelineTextMuted}>Show time: --</Text>
          </>
        )}
      </View>

      <Text style={styles.fieldLabel}>Notes</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Optional"
        multiline
        value={form.notes}
        onChangeText={(value) => handleChange("notes", value)}
      />

      <Text style={styles.helper}>Enter the rider's name for this show plan.</Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable style={styles.button} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? "Saving..." : existingShow ? "Update Show Plan" : "Save Show Plan"}</Text>
      </Pressable>
      {existingShow ? (
        <Pressable style={styles.deleteAction} onPress={handleDelete} disabled={loading}>
          <Text style={styles.deleteActionText}>Delete Show Plan</Text>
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
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#3f2e24",
  },
  subtitle: {
    color: "#6f6257",
    marginTop: 6,
    marginBottom: 14,
    lineHeight: 21,
  },
  helper: {
    color: "#7a6b60",
    marginBottom: 12,
  },
  lockedHorseCard: {
    backgroundColor: "#fffaf4",
    borderWidth: 1,
    borderColor: "#e0d3c1",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  lockedHorseLabel: {
    color: "#7a6b60",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  lockedHorseValue: {
    color: "#3f2e24",
    fontSize: 16,
    fontWeight: "700",
  },
  fieldLabel: {
    color: "#4f3e34",
    fontWeight: "700",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#fffaf4",
    borderWidth: 1,
    borderColor: "#ddcfbd",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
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
    color: "#3f2e24",
    fontWeight: "600",
  },
  dateFieldPlaceholder: {
    color: "#9b8b7d",
    fontWeight: "500",
  },
  pickerActions: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  secondaryButton: {
    alignSelf: "flex-start",
    backgroundColor: "#efe5d6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  secondaryButtonText: {
    color: "#5d4a3f",
    fontWeight: "700",
    fontSize: 12,
  },
  timingGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 4,
  },
  timingField: {
    width: "48%",
  },
  timelineCard: {
    backgroundColor: "#fffaf4",
    borderWidth: 1,
    borderColor: "#e6dbc9",
    borderRadius: 16,
    padding: 18,
    marginTop: 4,
    marginBottom: 14,
  },
  timelineTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#4b372b",
    marginBottom: 10,
  },
  timelineText: {
    color: "#5f5147",
    marginBottom: 8,
    lineHeight: 20,
  },
  timelineHint: {
    color: "#6f6257",
    marginBottom: 10,
    lineHeight: 20,
  },
  timelineTextMuted: {
    color: "#9b8b7d",
    marginBottom: 8,
    lineHeight: 20,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  error: {
    color: "#a94438",
    marginBottom: 12,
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
  deleteAction: {
    marginTop: 12,
    alignItems: "center",
    paddingVertical: 12,
  },
  deleteActionText: {
    color: "#a94438",
    fontWeight: "700",
  },
});
