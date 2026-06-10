import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { hasMinPasswordLength, isValidEmail } from "../utils/validation";

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const scrollRef = useRef(null);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!form.email || !form.password) {
      setError("Enter your email and password.");
      return;
    }

    if (!isValidEmail(form.email)) {
      setError("Enter a valid email address.");
      return;
    }

    if (!hasMinPasswordLength(form.password, 6)) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await login(form);
    } catch (requestError) {
      if (requestError.code === "ECONNABORTED") {
        setError("Request timed out. Check your connection or try again.");
      } else {
        setError(requestError.response?.data?.message || "Login failed. Check your credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 72 : 0}
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.logoWrap}>
            <View style={styles.logoCircle}>
              <MaterialCommunityIcons name="horse-variant-fast" size={44} color="#fffaf4" />
            </View>
          </View>
          <Text style={styles.title}>EquiSchedule</Text>
          <Text style={styles.subtitle}>
            Organize important horse dates, lesson schedules, show planning, and expenses in one place.
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={form.email}
            onChangeText={(value) => handleChange("email", value)}
            onFocus={() => scrollRef.current?.scrollTo({ y: 220, animated: true })}
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            secureTextEntry
            value={form.password}
            onChangeText={(value) => handleChange("password", value)}
            onFocus={() => scrollRef.current?.scrollTo({ y: 300, animated: true })}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Pressable style={styles.button} onPress={handleSubmit} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? "Signing in..." : "Login"}</Text>
          </Pressable>
          <Pressable onPress={() => navigation.navigate("Register")}>
            <Text style={styles.link}>Need an account? Register</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: "#f8f3eb",
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 28,
    paddingBottom: 180,
  },
  container: {
    width: "100%",
    backgroundColor: "#f8f3eb",
    maxWidth: 440,
    alignSelf: "center",
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    color: "#3f2e24",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#6c5f56",
    marginBottom: 24,
    lineHeight: 22,
    textAlign: "center",
  },
  logoWrap: {
    alignItems: "center",
    marginBottom: 12,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#6f4e37",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#4e342e",
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  input: {
    backgroundColor: "#fffaf4",
    borderColor: "#ddcfbd",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#6f4e37",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  link: {
    marginTop: 18,
    textAlign: "center",
    color: "#6f4e37",
    fontWeight: "600",
  },
  error: {
    color: "#a94438",
    marginBottom: 4,
  },
});
