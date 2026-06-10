import React from "react";
import { StyleSheet, Text, View } from "react-native";

export default function AccessDenied({ title = "Access restricted", message }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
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
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#4b372b",
    marginBottom: 10,
  },
  message: {
    color: "#6f6257",
    textAlign: "center",
    lineHeight: 21,
  },
});
