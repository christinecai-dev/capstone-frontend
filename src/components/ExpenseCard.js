import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { formatDate } from "../utils/dateHelpers";

export default function ExpenseCard({ expense }) {
  const horseLabel =
    expense.horse?.name ||
    expense.horseName ||
    (typeof expense.horseId === "object" ? expense.horseId?.name || expense.horseId?._id : expense.horseId) ||
    "Horse TBD";

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{expense.category}</Text>
      <Text style={styles.amount}>${Number(expense.amount || 0).toFixed(2)}</Text>
      <Text style={styles.meta}>{horseLabel}</Text>
      <Text style={styles.meta}>{formatDate(expense.date)}</Text>
      <Text style={styles.notes}>{expense.notes || "No notes added."}</Text>
    </View>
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
  amount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#4c6b37",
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
