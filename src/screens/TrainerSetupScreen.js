import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";

export default function TrainerSetupScreen() {
  const { markSetupComplete, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>Trainer Setup</Text>
      <Text style={styles.title}>Create a training group or join an existing barn/team.</Text>
      <Text style={styles.body}>
        This first-time setup gets your dashboard ready for lesson scheduling and show coordination.
      </Text>
      <Pressable style={styles.primaryButton} onPress={() => markSetupComplete()}>
        <Text style={styles.primaryButtonText}>Create Group</Text>
      </Pressable>
      <Pressable style={styles.secondaryButton} onPress={() => markSetupComplete()}>
        <Text style={styles.secondaryButtonText}>Join Group</Text>
      </Pressable>
      <View style={styles.footer}>
        <Pressable style={styles.linkButton} onPress={logout}>
          <Text style={styles.linkButtonText}>Log Out</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    backgroundColor: "#f8f3eb",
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
    marginBottom: 22,
  },
  primaryButton: {
    backgroundColor: "#6f4e37",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 12,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: "#efe5d6",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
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
});
