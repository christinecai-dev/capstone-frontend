import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export default function Loading({ message = "Loading..." }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#6f4e37" />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  text: {
    marginTop: 12,
    color: "#6b5b52",
    fontSize: 15,
  },
});
