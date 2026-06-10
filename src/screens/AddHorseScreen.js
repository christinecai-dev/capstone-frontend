import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import AccessDenied from "../components/AccessDenied";
import { useAuth } from "../context/AuthContext";
import { horsesApi } from "../services/api";

export default function AddHorseScreen({ navigation, route }) {
  const { user, refreshSetupStatus } = useAuth();
  const existingHorse = route.params?.horse;
  const currentYear = new Date().getFullYear();
  const [form, setForm] = useState({
    name: existingHorse?.name || "",
    birthYear: existingHorse?.age ? String(currentYear - Number(existingHorse.age)) : "",
    notes: existingHorse?.notes || "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const calculatedAge = form.birthYear ? currentYear - Number(form.birthYear) : null;

  if (user?.role !== "owner") {
    return <AccessDenied message="Only owners can create or edit horse profiles." />;
  }

  const handleChange = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!form.name) {
      setError("Horse name is required.");
      return;
    }

    if (!form.birthYear || Number.isNaN(Number(form.birthYear)) || calculatedAge === null || calculatedAge < 0) {
      setError("Select a valid birth year.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const payload = {
        name: form.name.trim(),
        age: calculatedAge,
        notes: form.notes,
      };

      if (existingHorse?._id) {
        await horsesApi.update(existingHorse._id, payload);
      } else {
        await horsesApi.create(payload);
      }
      await refreshSetupStatus();
      navigation.goBack();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save horse.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput style={styles.input} placeholder="Horse name" value={form.name} onChangeText={(value) => handleChange("name", value)} />
      <TextInput
        style={styles.input}
        placeholder="Birth year"
        keyboardType="numeric"
        value={form.birthYear}
        onChangeText={(value) => handleChange("birthYear", value.replace(/[^0-9]/g, "").slice(0, 4))}
      />
      <View style={styles.ageCard}>
        <Text style={styles.ageLabel}>Calculated Age</Text>
        <Text style={styles.ageValue}>{calculatedAge !== null && calculatedAge >= 0 ? `${calculatedAge} years old` : "Select a birth year"}</Text>
      </View>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Notes"
        multiline
        value={form.notes}
        onChangeText={(value) => handleChange("notes", value)}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable style={styles.button} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.buttonText}>
          {loading ? "Saving..." : existingHorse ? "Update Horse" : route.params?.firstSetup ? "Save First Horse" : "Add Horse"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f8f3eb",
  },
  input: {
    backgroundColor: "#fffaf4",
    borderWidth: 1,
    borderColor: "#ddcfbd",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  ageCard: {
    backgroundColor: "#fffaf4",
    borderWidth: 1,
    borderColor: "#ddcfbd",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  ageLabel: {
    color: "#8a6a52",
    fontWeight: "700",
    marginBottom: 4,
  },
  ageValue: {
    color: "#4b372b",
    fontSize: 16,
    fontWeight: "600",
  },
  textArea: {
    minHeight: 120,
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
});
