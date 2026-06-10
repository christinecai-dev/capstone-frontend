import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import AccessDenied from "../components/AccessDenied";
import FormOptionSelector from "../components/FormOptionSelector";
import Loading from "../components/Loading";
import { useAuth } from "../context/AuthContext";
import { expensesApi, horsesApi } from "../services/api";

export default function AddExpenseScreen({ navigation }) {
  const { user } = useAuth();
  const [horses, setHorses] = useState([]);
  const [form, setForm] = useState({
    horseId: "",
    category: "",
    amount: "",
    date: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [isLoadingHorses, setIsLoadingHorses] = useState(true);
  const [error, setError] = useState("");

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
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!form.horseId || !form.category || !form.amount || !form.date) {
      setError("Horse, category, amount, and date are required.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await expensesApi.create({
        ...form,
        amount: Number(form.amount),
      });
      navigation.goBack();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save expense.");
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== "owner") {
    return <AccessDenied message="Only owners can add horse expenses." />;
  }

  if (isLoadingHorses) {
    return <Loading message="Loading your horses..." />;
  }

  if (!horses.length) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>Record horse information first</Text>
        <Text style={styles.emptyText}>
          Add a horse profile before logging expenses so you can choose the correct horse for each amount, note, and date.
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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <FormOptionSelector
        label="Horse"
        options={horseOptions}
        selectedValue={form.horseId}
        onSelect={(value) => handleChange("horseId", value)}
        emptyMessage="Add a horse first to track an expense."
      />
      <TextInput style={styles.input} value={form.category} onChangeText={(value) => handleChange("category", value)} placeholder="Category" />
      <TextInput style={styles.input} value={form.amount} onChangeText={(value) => handleChange("amount", value)} placeholder="Amount" keyboardType="decimal-pad" />
      <TextInput style={styles.input} value={form.date} onChangeText={(value) => handleChange("date", value)} placeholder="Date or ISO datetime" />
      <TextInput
        style={[styles.input, styles.textArea]}
        value={form.notes}
        onChangeText={(value) => handleChange("notes", value)}
        placeholder="Notes"
        multiline
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable style={styles.button} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? "Saving..." : "Add Expense"}</Text>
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
