import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useAuth } from "../context/AuthContext";

export default function StudentSetupScreen() {
  const { markSetupComplete, logout } = useAuth();
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");

  const handleJoin = async () => {
    if (!inviteCode.trim()) {
      setError("Enter an invite code to continue.");
      return;
    }

    setError("");
    await markSetupComplete();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>Student Setup</Text>
      <Text style={styles.title}>Join your trainer or barn group to see your lessons and show schedule.</Text>
      <TextInput
        style={styles.input}
        placeholder="Invite code"
        autoCapitalize="characters"
        value={inviteCode}
        onChangeText={setInviteCode}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable style={styles.button} onPress={handleJoin}>
        <Text style={styles.buttonText}>Join Group</Text>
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
    marginBottom: 18,
  },
  input: {
    backgroundColor: "#fffaf4",
    borderWidth: 1,
    borderColor: "#ddcfbd",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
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
  error: {
    color: "#a94438",
    marginBottom: 12,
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
