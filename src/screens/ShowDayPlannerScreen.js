import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import AccessDenied from "../components/AccessDenied";
import FormOptionSelector from "../components/FormOptionSelector";
import Loading from "../components/Loading";
import { useAuth } from "../context/AuthContext";
import { showsApi } from "../services/api";
import { calculateShowDayTimeline, formatDateTime } from "../utils/dateHelpers";

export default function ShowDayPlannerScreen() {
  const { user } = useAuth();
  const [shows, setShows] = useState([]);
  const [selectedShowId, setSelectedShowId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    showTime: "",
    driveMinutes: "60",
    tackUpMinutes: "30",
    warmUpMinutes: "20",
    bufferMinutes: "15",
  });

  useEffect(() => {
    loadShows();
  }, []);

  const loadShows = async () => {
    try {
      setError("");
      const response = await showsApi.getAll();
      const showList = response.data || [];
      setShows(showList);
      if (showList.length && !selectedShowId) {
        const firstShow = showList[0];
        setSelectedShowId(firstShow._id);
        setForm((current) => ({
          ...current,
          showTime: firstShow.showTime || "",
          driveMinutes: String(firstShow.driveTimeMinutes ?? 60),
          tackUpMinutes: String(firstShow.tackUpMinutes ?? 30),
          warmUpMinutes: String(firstShow.warmupMinutes ?? 20),
          bufferMinutes: String(firstShow.bufferMinutes ?? 15),
        }));
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load show schedule data.");
    } finally {
      setLoading(false);
    }
  };

  const timeline = useMemo(
    () =>
      calculateShowDayTimeline({
        showTime: form.showTime,
        driveMinutes: Number(form.driveMinutes || 0),
        tackUpMinutes: Number(form.tackUpMinutes || 0),
        warmUpMinutes: Number(form.warmUpMinutes || 0),
        bufferMinutes: Number(form.bufferMinutes || 0),
      }),
    [form.showTime, form.driveMinutes, form.tackUpMinutes, form.warmUpMinutes, form.bufferMinutes]
  );

  const selectedShow = shows.find((show) => show._id === selectedShowId);

  const applyShow = (showId) => {
    const show = shows.find((item) => item._id === showId);

    if (!show) {
      return;
    }

    setSelectedShowId(showId);
    setForm({
      showTime: show.showTime || "",
      driveMinutes: String(show.driveTimeMinutes ?? 60),
      tackUpMinutes: String(show.tackUpMinutes ?? 30),
      warmUpMinutes: String(show.warmupMinutes ?? 20),
      bufferMinutes: String(show.bufferMinutes ?? 15),
    });
  };

  if (user?.role !== "trainer") {
    return <AccessDenied message="The show day planner is only available to trainers." />;
  }

  if (loading) {
    return <Loading message="Loading planner data..." />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Show Day Planner</Text>
      <Text style={styles.subtitle}>Use a backend show time or enter one manually to build your timeline.</Text>
      <FormOptionSelector
        label="Scheduled Show"
        options={shows.map((show) => ({
          value: show._id,
          label: show.showName || "Scheduled show",
        }))}
        selectedValue={selectedShowId}
        onSelect={applyShow}
        emptyMessage="No scheduled shows available yet."
      />
      <TextInput style={styles.input} placeholder="Show time" value={form.showTime} onChangeText={(value) => setForm((current) => ({ ...current, showTime: value }))} />
      <TextInput style={styles.input} placeholder="Drive time in minutes" keyboardType="numeric" value={form.driveMinutes} onChangeText={(value) => setForm((current) => ({ ...current, driveMinutes: value }))} />
      <TextInput style={styles.input} placeholder="Tack-up time in minutes" keyboardType="numeric" value={form.tackUpMinutes} onChangeText={(value) => setForm((current) => ({ ...current, tackUpMinutes: value }))} />
      <TextInput style={styles.input} placeholder="Warm-up time in minutes" keyboardType="numeric" value={form.warmUpMinutes} onChangeText={(value) => setForm((current) => ({ ...current, warmUpMinutes: value }))} />
      <TextInput style={styles.input} placeholder="Buffer time in minutes" keyboardType="numeric" value={form.bufferMinutes} onChangeText={(value) => setForm((current) => ({ ...current, bufferMinutes: value }))} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {timeline ? (
        <View style={styles.timelineCard}>
          <Text style={styles.timelineTitle}>Show Day Timeline</Text>
          <Text style={styles.timelineText}>Leave barn: {formatDateTime(timeline.leaveBarnTime)}</Text>
          <Text style={styles.timelineText}>Arrival: {formatDateTime(timeline.arrivalTime)}</Text>
          <Text style={styles.timelineText}>Tack-up start: {formatDateTime(timeline.tackUpStart)}</Text>
          <Text style={styles.timelineText}>Warm-up start: {formatDateTime(timeline.warmUpStart)}</Text>
          <Text style={styles.timelineText}>Show time: {formatDateTime(timeline.showTime)}</Text>
        </View>
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Enter a show time to calculate your timeline.</Text>
        </View>
      )}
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
  input: {
    backgroundColor: "#fffaf4",
    borderWidth: 1,
    borderColor: "#ddcfbd",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  timelineCard: {
    backgroundColor: "#fffaf4",
    borderWidth: 1,
    borderColor: "#e6dbc9",
    borderRadius: 16,
    padding: 18,
    marginTop: 8,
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
  emptyCard: {
    backgroundColor: "#fffaf4",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#eadfce",
  },
  emptyTitle: {
    color: "#6f6257",
  },
  error: {
    color: "#a94438",
    marginBottom: 12,
  },
});
