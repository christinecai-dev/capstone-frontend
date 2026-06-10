import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Loading from "../components/Loading";
import ShowCard from "../components/ShowCard";
import { useAuth } from "../context/AuthContext";
import { showsApi } from "../services/api";

export default function ShowScheduleScreen({ navigation }) {
  const { user } = useAuth();
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const canEditShows = user?.role === "trainer" || user?.role === "owner";

  const loadShows = useCallback(async () => {
    try {
      setError("");
      const response = await showsApi.getAll();
      setShows(response.data || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load show entries.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadShows();
    }, [loadShows])
  );

  if (loading) {
    return <Loading message="Loading show schedule..." />;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {
        setRefreshing(true);
        loadShows();
      }} />}
    >
      <View style={styles.headerRow}>
        <Text style={styles.title}>Show Schedule</Text>
        <Text style={styles.helpText}>Tap an entry to edit it.</Text>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!shows.length && !error ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No show entries yet</Text>
          <Text style={styles.emptyText}>Show plans will appear here for both owners and trainers.</Text>
        </View>
      ) : null}
      {shows.map((show) => (
        <ShowCard
          key={show._id || `${show.showName}-${show.showTime}`}
          show={show}
          onPress={() => navigation.navigate("AddShow", { show })}
        />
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#3f2e24",
  },
  helpText: {
    color: "#6f6257",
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
  error: {
    color: "#a94438",
    marginBottom: 12,
  },
});
