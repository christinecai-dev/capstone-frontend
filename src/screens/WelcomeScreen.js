import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.logoCircle}>
        <MaterialCommunityIcons name="horse-variant-fast" size={52} color="#fffaf4" />
      </View>
      <Text style={styles.title}>EquiSchedule</Text>
      <Text style={styles.subtitle}>
        A mobile app for horse owners to manage horse care, lessons, shows, and expenses.
      </Text>
      <Pressable style={styles.primaryButton} onPress={() => navigation.navigate("Login")}>
        <Text style={styles.primaryButtonText}>Login</Text>
      </Pressable>
      <Pressable style={styles.secondaryButton} onPress={() => navigation.navigate("Register")}>
        <Text style={styles.secondaryButtonText}>Create Account</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8f3eb",
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#6f4e37",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 34,
    fontWeight: "700",
    color: "#3f2e24",
    marginBottom: 10,
  },
  subtitle: {
    textAlign: "center",
    color: "#6f6257",
    lineHeight: 23,
    marginBottom: 28,
  },
  primaryButton: {
    width: "100%",
    backgroundColor: "#6f4e37",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 12,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  secondaryButton: {
    width: "100%",
    backgroundColor: "#efe5d6",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#5d4a3f",
    fontWeight: "700",
    fontSize: 16,
  },
});
