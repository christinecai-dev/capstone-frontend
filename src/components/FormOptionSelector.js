import React from "react";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

export default function FormOptionSelector({
  label,
  options,
  selectedValue,
  onSelect,
  emptyMessage = "No options available.",
}) {
  return (
    <>
      <Text style={styles.label}>{label}</Text>
      {options.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {options.map((option) => {
            const isSelected = option.value === selectedValue;

            return (
              <Pressable
                key={option.value}
                style={[styles.option, isSelected && styles.optionSelected]}
                onPress={() => onSelect(option.value)}
              >
                <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : (
        <Text style={styles.emptyText}>{emptyMessage}</Text>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  label: {
    color: "#4f3e34",
    fontWeight: "700",
    marginBottom: 6,
  },
  row: {
    gap: 8,
    paddingBottom: 10,
    marginBottom: 8,
  },
  option: {
    backgroundColor: "#efe5d6",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  optionSelected: {
    backgroundColor: "#6f4e37",
  },
  optionText: {
    color: "#5d4a3f",
    fontWeight: "600",
  },
  optionTextSelected: {
    color: "#fff",
  },
  emptyText: {
    color: "#7a6b60",
    marginBottom: 12,
  },
});
