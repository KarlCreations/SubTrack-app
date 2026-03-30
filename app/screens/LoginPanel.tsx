import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Theme } from "../components/types";

type LoginPanelProps = {
  theme: Theme;
  email: string;
  password: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onLogin: (email: string, password: string) => Promise<string | null>;
  onSignup: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<string | null>;
  authError?: string | null;
};

export default function LoginPanel({
  theme,
  email,
  password,
  onEmailChange,
  onPasswordChange,
  onLogin,
  onSignup,
  authError,
}: LoginPanelProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const isSignup = mode === "signup";
  const errorMessage = localError || authError;

  const handleSubmit = async () => {
    setLocalError(null);
    if (!email.trim() || !password.trim()) {
      setLocalError("Please enter your email and password.");
      return;
    }
    if (isSignup) {
      if (!fullName.trim()) {
        setLocalError("Please enter your full name.");
        return;
      }
      if (password !== confirmPassword) {
        setLocalError("Passwords do not match.");
        return;
      }
      const error = await onSignup(email.trim(), password, fullName.trim());
      if (error) {
        setLocalError(error);
      }
      return;
    }
    const error = await onLogin(email.trim(), password);
    if (error) {
      setLocalError(error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View
        style={[
          styles.card,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.appTitle, { color: theme.subtext }]}>
          Subs Track
        </Text>
        <Text style={[styles.title, { color: theme.text }]}>
          {isSignup ? "Create account" : "Welcome back"}
        </Text>
        <Text style={[styles.subtitle, { color: theme.subtext }]}>
          {isSignup
            ? "Start tracking your subscriptions in one calm dashboard."
            : "Track Netflix, Spotify, and business tools in one calm dashboard."}
        </Text>

        {isSignup && (
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: theme.subtext }]}>
              Full name
            </Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Enter your full name"
              placeholderTextColor={theme.muted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.input,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
            />
          </View>
        )}

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: theme.subtext }]}>
            Email
          </Text>
          <TextInput
            value={email}
            onChangeText={onEmailChange}
            placeholder="Enter your email"
            placeholderTextColor={theme.muted}
            style={[
              styles.input,
              {
                backgroundColor: theme.input,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: theme.subtext }]}>
            Password
          </Text>
          <TextInput
            value={password}
            onChangeText={onPasswordChange}
            placeholder="Enter your password"
            placeholderTextColor={theme.muted}
            style={[
              styles.input,
              {
                backgroundColor: theme.input,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
            secureTextEntry
          />
        </View>

        {isSignup && (
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: theme.subtext }]}>
              Confirm password
            </Text>
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Re-enter your password"
              placeholderTextColor={theme.muted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.input,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
              secureTextEntry
            />
          </View>
        )}

        <Pressable
          style={[styles.primaryButton, { backgroundColor: theme.button }]}
          onPress={handleSubmit}
        >
          <Text style={[styles.primaryButtonText, { color: theme.buttonText }]}>
            {isSignup ? "Create account" : "Sign In"}
          </Text>
        </Pressable>
        {errorMessage ? (
          <Text style={[styles.errorText, { color: theme.danger }]}>
            {errorMessage}
          </Text>
        ) : null}

        <Pressable
          style={styles.switchRow}
          onPress={() =>
            setMode((prev) => (prev === "login" ? "signup" : "login"))
          }
        >
          <Text style={[styles.footerText, { color: theme.muted }]}>
            {isSignup
              ? "Already have an account?"
              : "New here? Create an account."}
          </Text>
          <Text style={[styles.switchText, { color: theme.accent }]}>
            {isSignup ? "Sign in" : "Sign up"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    gap: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
  },
  appTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0F172A",
  },
  subtitle: {
    color: "#64748B",
    lineHeight: 22,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    color: "#1F2937",
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: "#0F172A",
  },
  primaryButton: {
    backgroundColor: "#111827",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 4,
    shadowColor: "#111827",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  primaryButtonText: {
    color: "#F9FAFB",
    fontWeight: "600",
  },
  footerText: {
    color: "#94A3B8",
    textAlign: "center",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 4,
  },
  switchText: {
    fontWeight: "700",
  },
  errorText: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
});
