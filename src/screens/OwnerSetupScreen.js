import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import FormOptionSelector from "../components/FormOptionSelector";
import Loading from "../components/Loading";
import { useAuth } from "../context/AuthContext";
import { horsesApi } from "../services/api";

export default function OwnerSetupScreen({ navigation }) {
  const { logout, markSetupComplete } = useAuth();
  const [horses, setHorses] = useState([]);
  const [selectedHorseId, setSelectedHorseId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHorses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await horsesApi.getAll();
      const horseList = response.data || [];
      setHorses(horseList);
      if (horseList.length && !selectedHorseId) {
        setSelectedHorseId(horseList[0]._id);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load your horses.");
    } finally {
      setLoading(false);
    }
  }, [selectedHorseId]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", loadHorses);
    return unsubscribe;
  }, [navigation, loadHorses]);

  const selectedHorse = useMemo(
    () => horses.find((horse) => horse._id === selectedHorseId),
    [horses, selectedHorseId]
  );

  if (loading) {
    return <Loading message="Loading horse setup..." />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>Owner Setup</Text>
      {!horses.length ? (
        <>
          <Text style={styles.title}>Add your first horse to start using EquiSchedule.</Text>
          <Text style={styles.body}>
            Record your horse's name, age, and notes first. After that, you'll be able to choose that horse when adding important dates, reminders, and expenses.
          </Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Pressable style={styles.button} onPress={() => navigation.navigate("AddFirstHorse", { firstSetup: true })}>
            <Text style={styles.buttonText}>Add First Horse</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={styles.title}>Any other horses you'd like to add?</Text>
          <Text style={styles.body}>
            You can keep adding horses now, then choose one of the horses you added before continuing to your dashboard.
          </Text>
          <Pressable style={styles.button} onPress={() => navigation.navigate("AddFirstHorse", { firstSetup: true })}>
            <Text style={styles.buttonText}>Add Another Horse</Text>
          </Pressable>
          <View style={styles.selectorBlock}>
            <FormOptionSelector
              label="Choose a horse you added"
              options={horses.map((horse) => ({ value: horse._id, label: horse.name }))}
              selectedValue={selectedHorseId}
              onSelect={setSelectedHorseId}
            />
          </View>
          {selectedHorse ? (
            <View style={styles.horseCard}>
              <Text style={styles.horseName}>{selectedHorse.name}</Text>
              <Text style={styles.horseMeta}>Age: {selectedHorse.age ?? "N/A"}</Text>
              <Text style={styles.horseNotes}>{selectedHorse.notes || "No notes added yet."}</Text>
            </View>
          ) : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Pressable style={styles.secondaryButton} onPress={() => markSetupComplete()}>
            <Text style={styles.secondaryButtonText}>Continue to Dashboard</Text>
          </Pressable>
        </>
      )}
      <View style={styles.footer}>
        <Pressable style={styles.linkButton} onPress={logout}>
          <Text style={styles.linkButtonText}>Log Out</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f3eb",
  },
  content: {
    padding: 24,
    paddingBottom: 96,
    justifyContent: "center",
    flexGrow: 1,
  },
  eyebrow: {
    color: "#8a6a52",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    color: "#3f2e24",
    marginBottom: 12,
  },
  body: {
    color: "#6f6257",
    lineHeight: 23,
    marginBottom: 20,
  },
  selectorBlock: {
    marginTop: 20,
  },
  horseCard: {
    backgroundColor: "#fffaf4",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e1d4c2",
    marginTop: 8,
    marginBottom: 18,
  },
  horseName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#4b372b",
    marginBottom: 6,
  },
  horseMeta: {
    color: "#6f6257",
    marginBottom: 8,
  },
  horseNotes: {
    color: "#5d5047",
    lineHeight: 21,
  },
  button: {
    alignSelf: "flex-start",
    backgroundColor: "#6f4e37",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 14,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
  },
  secondaryButton: {
    alignSelf: "flex-start",
    backgroundColor: "#efe5d6",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 14,
  },
  secondaryButtonText: {
    color: "#5d4a3f",
    fontWeight: "700",
  },
  footer: {
    position: "absolute",
    right: 24,
    bottom: 32,
  },
  linkButton: {
    alignSelf: "flex-end",
  },
  linkButtonText: {
    color: "#6f4e37",
    fontWeight: "700",
  },
  error: {
    color: "#a94438",
    marginBottom: 12,
  },
});
