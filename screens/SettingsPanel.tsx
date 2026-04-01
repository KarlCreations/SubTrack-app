import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { Theme } from "../components/types";
import { IconSymbol } from "../components/ui/icon-symbol";

type SettingsPanelProps = {
  email: string;
  fullName?: string;
  theme: Theme;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onLogout: () => void;
};

const cadenceOptions = ["3 days", "5 days", "1 week", "2 weeks"] as const;

const confirmLogout = (onLogout: () => void) => {
  Alert.alert("Log out", "Are you sure you want to log out?", [
    { text: "Cancel", style: "cancel" },
    {
      text: "Log out",
      onPress: () => onLogout(),
    },
  ]);
};

export default function SettingsPanel({
  email,
  fullName,
  theme,
  isDarkMode,
  onToggleDarkMode,
  onLogout,
}: SettingsPanelProps) {
  const displayName =
    fullName?.trim() || (email ? email.split("@")[0] : "Subscriber");
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  const [isCadenceOpen, setIsCadenceOpen] = useState(false);
  const [cadence, setCadence] =
    useState<(typeof cadenceOptions)[number]>("3 days");
  const [savedCadence, setSavedCadence] =
    useState<(typeof cadenceOptions)[number]>("3 days");
  const hasCadenceChanges = cadence !== savedCadence;

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>Settings</Text>
      <View
        style={[
          styles.profileCard,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <View style={styles.profileHeader}>
          <View style={[styles.avatar, { backgroundColor: theme.accentSoft }]}>
            <Text style={[styles.avatarText, { color: theme.accent }]}>
              {initials || "S"}
            </Text>
          </View>
          <View>
            <Text style={[styles.profileName, { color: theme.text }]}>
              {displayName}
            </Text>
            <Text style={[styles.profileEmail, { color: theme.subtext }]}>
              {email || "sagliba.karl@gmail.com"}
            </Text>
          </View>
        </View>
        <Text style={[styles.profileMeta, { color: theme.subtext }]}>
          Member since March 2025
        </Text>
        <Pressable
          style={[styles.profileButton, { backgroundColor: theme.input }]}
          onPress={() => confirmLogout(onLogout)}
        >
          <Text style={[styles.profileButtonText, { color: theme.text }]}>
            Log out
          </Text>
        </Pressable>
      </View>
      <View
        style={[
          styles.settingRow,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.settingLabel, { color: theme.subtext }]}>
          Monthly budget
        </Text>
        <Text style={[styles.settingValue, { color: theme.text }]}>$45.00</Text>
      </View>
      <View
        style={[
          styles.settingRow,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <View style={styles.settingContent}>
          <Text style={[styles.settingLabel, { color: theme.subtext }]}>
            Reminder cadence
          </Text>
          <Pressable
            style={[
              styles.dropdownTrigger,
              { backgroundColor: theme.input, borderColor: theme.border },
            ]}
            onPress={() => setIsCadenceOpen((prev) => !prev)}
          >
            <Text style={{ color: theme.text }}>{cadence} ▼</Text>
          </Pressable>
          {isCadenceOpen && (
            <View
              style={[
                styles.dropdownMenu,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              {cadenceOptions.map((option) => (
                <Pressable
                  key={option}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setCadence(option);
                    setIsCadenceOpen(false);
                  }}
                >
                  <Text style={{ color: theme.text }}>{option}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {hasCadenceChanges && (
            <View style={styles.saveRow}>
              <Text style={[styles.saveNotice, { color: theme.subtext }]}>
                Changes not saved
              </Text>
              <Pressable
                style={[
                  styles.saveButton,
                  { backgroundColor: theme.accentSoft },
                ]}
                onPress={() => setSavedCadence(cadence)}
              >
                <Text style={[styles.saveButtonText, { color: theme.accent }]}>
                  Save
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
      <View
        style={[
          styles.settingRow,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.settingLabel, { color: theme.subtext }]}>
          Default payment
        </Text>
        <Text style={[styles.settingValue, { color: theme.text }]}>
          Visa · 2841
        </Text>
      </View>
      <View
        style={[
          styles.settingRow,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.settingLabel, { color: theme.subtext }]}>
          Night mode
        </Text>
        <Switch
          value={isDarkMode}
          onValueChange={onToggleDarkMode}
          trackColor={{ false: theme.border, true: theme.accentSoft }}
          thumbColor={isDarkMode ? theme.accent : theme.muted}
        />
      </View>
      <View
        style={[
          styles.settingRow,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.settingLabel, { color: theme.subtext }]}>
          Link Your Accounts
        </Text>
        <Pressable onPress={() => alert("Linking accounts coming soon!")}>
          <IconSymbol name="arrow.right" size={25} color={theme.accent} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 12,
    shadowColor: "#0F172A",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#4F46E5",
    fontWeight: "700",
    fontSize: 18,
  },
  profileName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  profileEmail: {
    color: "#64748B",
    marginTop: 2,
  },
  profileMeta: {
    color: "#475569",
  },
  profileButton: {
    alignSelf: "flex-start",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  profileButtonText: {
    color: "#0F172A",
    fontWeight: "600",
  },
  settingRow: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  settingContent: {
    flex: 1,
    gap: 8,
  },
  settingLabel: {
    color: "#475569",
    fontWeight: "600",
    fontSize: 15,
  },
  settingValue: {
    color: "#0F172A",
    fontWeight: "700",
  },
  dropdownTrigger: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#F8FAFC",
  },
  dropdownMenu: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    overflow: "hidden",
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  saveRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },
  saveNotice: {
    fontSize: 12,
    fontWeight: "600",
  },
  saveButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  saveButtonText: {
    fontSize: 12,
    fontWeight: "700",
  },
});
