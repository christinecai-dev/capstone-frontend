import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";

export default function ScheduleHomeScreen({ navigation }) {
  const { user } = useAuth();
  const isOwner = user?.role === "owner";
  const isTrainer = user?.role === "trainer";

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Schedule</Text>
      <Text style={styles.subtitle}>
        Open the part of EquiSchedule you want to manage next.
      </Text>

      {isOwner ? (
        <>
          <Pressable style={styles.card} onPress={() => navigation.navigate("ImportantDatesList")}>
            <Text style={styles.cardTitle}>Important Dates</Text>
            <Text style={styles.cardBody}>Track vaccinations, deworming, farrier work, vet visits, and board dates.</Text>
          </Pressable>
          <Pressable style={styles.card} onPress={() => navigation.navigate("ExpensesList")}>
            <Text style={styles.cardTitle}>Expenses</Text>
            <Text style={styles.cardBody}>Review horse expenses and add new cost records.</Text>
          </Pressable>
        </>
      ) : null}

      {(isOwner || isTrainer) ? (
        <>
          <Pressable style={styles.card} onPress={() => navigation.navigate("LessonScheduleList")}>
            <Text style={styles.cardTitle}>Lessons</Text>
            <Text style={styles.cardBody}>View and manage lesson schedules.</Text>
          </Pressable>
          <Pressable style={styles.card} onPress={() => navigation.navigate("ShowScheduleList")}>
            <Text style={styles.cardTitle}>Shows</Text>
            <Text style={styles.cardBody}>View show entries and open the show day planner.</Text>
          </Pressable>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f8f3eb",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#3f2e24",
    marginBottom: 8,
  },
  subtitle: {
    color: "#6f6257",
    lineHeight: 21,
    marginBottom: 18,
  },
  card: {
    backgroundColor: "#fffaf4",
    borderWidth: 1,
    borderColor: "#e5d8c7",
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
  },
  cardTitle: {
    color: "#4b372b",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
  },
  cardBody: {
    color: "#6f6257",
    lineHeight: 20,
  },
});
