import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { TabKey, Theme } from "./types";
import { IconSymbol } from "./ui/icon-symbol";

type AppFooterProps = {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  onAddPress: () => void;
  theme: Theme;
};

const footerTabs: { key: TabKey; label: string }[] = [
  { key: "dashboard", label: "Home" },
  { key: "subscriptions", label: "Subscriptions" },
  { key: "insights", label: "Reports" },
  { key: "settings", label: "Settings" },
];

export default function AppFooter({
  activeTab,
  onTabChange,
  onAddPress,
  theme,
}: AppFooterProps) {
  return (
    <View
      style={[
        styles.footer,
        { backgroundColor: theme.card, borderTopColor: theme.border },
      ]}
    >
      <View style={styles.footerRow}>
        {footerTabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              style={styles.footerItem}
              onPress={() => onTabChange(tab.key)}
            >
              <View
                style={[
                  styles.footerIcon,
                  { backgroundColor: theme.input },
                  isActive && styles.footerIconActive,
                  isActive && { backgroundColor: theme.accentSoft },
                ]}
              >
                <Text
                  style={[
                    styles.footerIconText,
                    isActive && styles.footerIconTextActive,
                  ]}
                >
                  <IconSymbol
                    name={
                      tab.key === "dashboard"
                        ? "house.fill"
                        : tab.key === "subscriptions"
                          ? "paperplane.fill"
                          : tab.key === "insights"
                            ? "chevron.left.forwardslash.chevron.right"
                          : "chevron.right"
                    }
                    size={18}
                    color={isActive ? theme.accent : theme.muted}
                  />
                </Text>
              </View>
              <Text
                style={[
                  styles.footerLabel,
                  { color: theme.muted },
                  isActive && styles.footerLabelActive,
                  isActive && { color: theme.accent },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        style={[styles.addButton, { backgroundColor: theme.accent }]}
        onPress={onAddPress}
      >
        <Text style={[styles.addButtonText, { color: theme.buttonText }]}>
          +
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 16,
    paddingBottom: 18,
    paddingHorizontal: 24,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  footerItem: {
    alignItems: "center",
    gap: 6,
  },
  footerIcon: {
    width: 28,
    height: 28,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  footerIconActive: {
    backgroundColor: "#E0E7FF",
  },
  footerIconText: {
    fontWeight: "700",
    color: "#94A3B8",
  },
  footerIconTextActive: {
    color: "#4F46E5",
  },
  footerLabel: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "600",
  },
  footerLabelActive: {
    color: "#4F46E5",
  },
  addButton: {
    position: "absolute",
    alignSelf: "center",
    top: -22,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#4F46E5",
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "700",
    marginTop: -2,
  },
});
