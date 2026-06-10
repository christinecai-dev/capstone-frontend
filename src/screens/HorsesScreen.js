import React, { useCallback, useEffect, useMemo, useState } from "react";
import { PanResponder, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import HorseCard from "../components/HorseCard";
import Loading from "../components/Loading";
import { horsesApi } from "../services/api";

export default function HorsesScreen({ navigation }) {
  const [horses, setHorses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadHorses = useCallback(async () => {
    try {
      setError("");
      const response = await horsesApi.getAll();
      setHorses(response.data || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load horses.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", loadHorses);
    return unsubscribe;
  }, [navigation, loadHorses]);

  const swipeResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gestureState) =>
          Math.abs(gestureState.dx) > 24 &&
          Math.abs(gestureState.dx) > Math.abs(gestureState.dy),
        onPanResponderRelease: (_, gestureState) => {
          if (gestureState.dx > 80) {
            navigation.navigate("Dashboard");
          }
        },
      }),
    [navigation]
  );

  if (loading) {
    return <Loading message="Loading horse profiles..." />;
  }

  return (
    <ScrollView
      {...swipeResponder.panHandlers}
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {
        setRefreshing(true);
        loadHorses();
      }} />}
    >
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!horses.length && !error ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Start With Your Horse</Text>
          <Text style={styles.emptyText}>
            Record your horse's name, age, and notes first. After that, you can choose that horse when adding care dates and expenses.
          </Text>
          <Pressable style={styles.primaryButton} onPress={() => navigation.navigate("AddHorse")}>
            <Text style={styles.primaryButtonText}>Add Your First Horse</Text>
          </Pressable>
        </View>
      ) : null}
      {horses.map((horse) => (
        <HorseCard
          key={horse._id || horse.name}
          horse={horse}
          onOpenDates={() => navigation.navigate("HorseImportantDates", { horse })}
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
  error: {
    color: "#a94438",
    marginBottom: 12,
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
  primaryButton: {
    marginTop: 16,
    alignSelf: "flex-start",
    backgroundColor: "#6f4e37",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
});
