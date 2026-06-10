import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Name</Text>
        <Text style={styles.value}>{user?.name || "Unknown user"}</Text>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{user?.email || "No email"}</Text>
        <Text style={styles.label}>Role</Text>
        <Text style={styles.value}>{user?.role || "No role"}</Text>
      </View>
      <Pressable style={styles.button} onPress={logout}>
        <Text style={styles.buttonText}>Logout</Text>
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
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#3f2e24",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#fffaf4",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e9dece",
    marginBottom: 16,
  },
  label: {
    color: "#8a6a52",
    fontWeight: "700",
    marginBottom: 4,
    marginTop: 8,
  },
  value: {
    color: "#4b372b",
    fontSize: 16,
  },
  button: {
    backgroundColor: "#6f4e37",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
  },
});
