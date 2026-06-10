import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import AccessDenied from "../components/AccessDenied";
import ExpenseCard from "../components/ExpenseCard";
import Loading from "../components/Loading";
import { useAuth } from "../context/AuthContext";
import { expensesApi } from "../services/api";
import { getMonthlyExpenseTotal } from "../utils/dateHelpers";

export default function ExpenseScreen({ navigation }) {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadExpenses = useCallback(async () => {
    try {
      setError("");
      const response = await expensesApi.getAll();
      setExpenses(response.data || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load expenses.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", loadExpenses);
    return unsubscribe;
  }, [navigation, loadExpenses]);

  if (user?.role !== "owner") {
    return <AccessDenied message="Horse expenses are only available to owners." />;
  }

  if (loading) {
    return <Loading message="Loading expenses..." />;
  }

  const monthlyTotal = getMonthlyExpenseTotal(expenses);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {
        setRefreshing(true);
        loadExpenses();
      }} />}
    >
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Monthly Total</Text>
        <Text style={styles.totalAmount}>${monthlyTotal.toFixed(2)}</Text>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!expenses.length && !error ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No expenses yet</Text>
          <Text style={styles.emptyText}>Track board, training, farrier, vet, and show fees here.</Text>
        </View>
      ) : null}
      {expenses.map((expense) => (
        <ExpenseCard key={expense._id || `${expense.category}-${expense.date}`} expense={expense} />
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
  totalCard: {
    backgroundColor: "#e6edd8",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
  },
  totalLabel: {
    color: "#5c6e45",
    fontWeight: "700",
    marginBottom: 4,
  },
  totalAmount: {
    color: "#344b1f",
    fontSize: 28,
    fontWeight: "700",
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
