import React from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Subscription, Theme } from "../components/types";

const logoMap: Record<string, { label: string; color: string; logo?: any }> = {
  Netflix: {
    label: "N",
    color: "#E50914",
    logo: require("../assets/images/netflixLogo.png"),
  },
  Spotify: {
    label: "S",
    color: "#1DB954",
    logo: require("../assets/images/spotifyLogo.png"),
  },
  Notion: {
    label: "N",
    color: "#111827",
    logo: require("../assets/images/notionLogo.png"),
  },
  "Canva Pro": {
    label: "C",
    color: "#00C4CC",
    logo: require("../assets/images/canvaLogo.png"),
  },
  "Cloud Storage": {
    label: "C",
    color: "#0EA5E9",
    logo: require("../assets/images/cloudLogo.png"),
  },
  Discord: {
    label: "D",
    color: "#5865F2",
    logo: require("../assets/images/discordLogo.png"),
  },
  Claude: {
    label: "C",
    color: "#F97316",
    logo: require("../assets/images/claudeLogo.png"),
  },
  Copilot: {
    label: "C",
    color: "#60A5FA",
    logo: require("../assets/images/copilotLogo.png"),
  },
  Cursor: {
    label: "C",
    color: "#4F46E5",
    logo: require("../assets/images/cursoraiLogo.png"),
  },
  OpenAI: {
    label: "O",
    color: "#10B981",
    logo: require("../assets/images/OpenAiLogo.png"),
  },
  "Google Services": {
    label: "G",
    color: "#0EA5E9",
    logo: require("../assets/images/googleServicesLogo.png"),
  },
};

type SubscriptionListProps = {
  subscriptions: Subscription[];
  theme: Theme;
  onEdit: (subscription: Subscription) => void;
  onToggleStatus: (subscription: Subscription) => void;
  onMarkPaid: (subscription: Subscription) => void;
  onDelete: (subscription: Subscription) => void;
};

export default function SubscriptionList({
  subscriptions,
  theme,
  onEdit,
  onToggleStatus,
  onMarkPaid,
  onDelete,
}: SubscriptionListProps) {
  const confirmDelete = (item: Subscription) => {
    Alert.alert(
      "Delete subscription",
      `Are you sure you want to delete ${item.name}?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => onDelete(item) },
      ],
    );
  };

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        Your subscriptions
      </Text>
      <View style={styles.cardStack}>
        {subscriptions.map((item) => (
          <View
            key={item.name}
            style={[
              styles.subCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View style={styles.subHeader}>
              <View style={styles.subTitleRow}>
                <View
                  style={[
                    styles.logoBadge,
                    {
                      backgroundColor: logoMap[item.name]?.logo
                        ? "#FFFFFF"
                        : (logoMap[item.name]?.color ?? "#FFFFFF"),
                      borderColor: theme.border,
                    },
                  ]}
                >
                  {logoMap[item.name]?.logo ? (
                    <Image
                      source={logoMap[item.name]?.logo}
                      style={styles.logoImage}
                    />
                  ) : (
                    <Text style={styles.logoText}>
                      {(
                        logoMap[item.name]?.label ?? item.name.charAt(0)
                      ).toUpperCase()}
                    </Text>
                  )}
                </View>
                <Text style={[styles.subName, { color: theme.text }]}>
                  {item.name}
                </Text>
              </View>
              <View
                style={[
                  styles.statusPill,
                  {
                    backgroundColor:
                      item.status === "Active"
                        ? theme.accentSoft
                        : theme.warning,
                  },
                ]}
              >
                <Text style={[styles.statusText, { color: theme.text }]}>
                  {item.status}
                </Text>
              </View>
            </View>

            <Text style={[styles.subMeta, { color: theme.subtext }]}>
              {item.category}
            </Text>
            <View style={styles.subFooter}>
              <View style={styles.subFooterRow}>
                <Text style={[styles.subPrice, { color: theme.text }]}>
                  ${item.price.toFixed(2)}
                </Text>
                <Text style={[styles.subBilling, { color: theme.subtext }]}>
                  Next: {item.nextBilling}
                </Text>
              </View>
              <View style={styles.actionRow}>
                <Pressable
                  style={[
                    styles.actionButton,
                    styles.actionButtonPaid,
                    { backgroundColor: theme.accentSoft },
                  ]}
                  onPress={() => onMarkPaid(item)}
                >
                  <Text style={[styles.actionText, { color: theme.accent }]}>
                    Paid
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.actionButton,
                    { backgroundColor: theme.input },
                  ]}
                  onPress={() => onEdit(item)}
                >
                  <Text style={[styles.actionText, { color: theme.text }]}>
                    Edit
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.actionButton,
                    styles.actionButtonDanger,
                    { backgroundColor: theme.danger },
                  ]}
                  onPress={() => confirmDelete(item)}
                >
                  <Text
                    style={[
                      styles.actionText,
                      {
                        color:
                          theme.background === "#0B1220"
                            ? "#F8FAFC"
                            : "#991B1B",
                      },
                    ]}
                  >
                    Delete
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        ))}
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
  cardStack: {
    gap: 12,
  },
  subCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 8,
    shadowColor: "#0F172A",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  subHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  subTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoBadge: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  logoImage: {
    width: 18,
    height: 18,
    borderRadius: 6,
    resizeMode: "contain",
  },
  logoText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 12,
  },
  subName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0F172A",
  },
  subMeta: {
    color: "#64748B",
  },
  subFooter: {
    gap: 10,
  },
  subFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  subPrice: {
    fontWeight: "700",
    color: "#111827",
  },
  subBilling: {
    color: "#64748B",
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
  },
  actionButtonWarn: {
    backgroundColor: "#FEF3C7",
  },
  actionButtonPaid: {
    backgroundColor: "#E0E7FF",
  },
  actionButtonDanger: {
    backgroundColor: "#FEE2E2",
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
