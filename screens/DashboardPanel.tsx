import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Subscription, Theme } from "../components/types";

type DashboardPanelProps = {
  subscriptions: Subscription[];
  theme: Theme;
  onAddPress: () => void;
};

const monthMap: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

export default function DashboardPanel({
  subscriptions,
  theme,
  onAddPress,
}: DashboardPanelProps) {
  const stats = useMemo(() => {
    const activeCount = subscriptions.filter(
      (item) => item.status === "Active",
    ).length;
    const totalSpend = subscriptions.reduce((sum, item) => sum + item.price, 0);
    const yearlySpend = totalSpend * 12;
    const upcoming = [...subscriptions]
      .sort((a, b) => a.nextBilling.localeCompare(b.nextBilling))
      .slice(0, 3);

    return { activeCount, totalSpend, yearlySpend, upcoming };
  }, [subscriptions]);

  const weekDays = useMemo(() => {
    const today = new Date();
    const dayOffset = (today.getDay() + 6) % 7;
    const start = new Date(today);
    start.setDate(today.getDate() - dayOffset);

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, []);

  const paymentsThisWeek = useMemo(() => {
    const year = new Date().getFullYear();
    const dates = new Set<string>();
    subscriptions.forEach((item) => {
      const [monthToken, dayToken] = item.nextBilling.split(" ");
      const monthIndex = monthMap[monthToken];
      const dayNumber = Number(dayToken);
      if (monthIndex === undefined || Number.isNaN(dayNumber)) {
        return;
      }
      const date = new Date(year, monthIndex, dayNumber);
      dates.add(date.toDateString());
    });
    return dates;
  }, [subscriptions]);

  return (
    <View style={styles.section}>
      <View
        style={[
          styles.weekCard,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.weekTitle, { color: theme.text }]}>This Week</Text>
        <View style={styles.weekRow}>
          {weekDays.map((date, index) => {
            const hasPayment = paymentsThisWeek.has(date.toDateString());
            const dayLabels = ["M", "T", "W", "TH", "F", "ST", "SN"];
            const dayNumber = date.getDate();
            return (
              <View key={date.toISOString()} style={styles.weekCell}>
                <Text style={[styles.weekDay, { color: theme.muted }]}>
                  {dayLabels[index] ?? "M"}
                </Text>
                <View
                  style={[
                    styles.weekDate,
                    hasPayment && { backgroundColor: theme.accentSoft },
                  ]}
                >
                  <Text
                    style={[
                      styles.weekDateText,
                      { color: hasPayment ? theme.accent : theme.text },
                    ]}
                  >
                    {dayNumber}
                  </Text>
                </View>
                {hasPayment && (
                  <View
                    style={[styles.weekDot, { backgroundColor: theme.accent }]}
                  />
                )}
              </View>
            );
          })}
        </View>
      </View>
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Total Monthly Spend</Text>
        <Text style={styles.heroValue}>${stats.totalSpend.toFixed(2)}</Text>
        <View style={styles.heroDivider} />
        <View style={styles.heroFooter}>
          <View style={styles.heroMetric}>
            <Text style={styles.metricLabel}>Yearly</Text>
            <Text style={styles.metricValue}>
              ${stats.yearlySpend.toFixed(2)}
            </Text>
          </View>
          <View style={styles.heroMetric}>
            <Text style={styles.metricLabel}>Active</Text>
            <Text style={styles.metricValue}>{stats.activeCount}</Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Upcoming Renewals
        </Text>
        <Pressable
          style={[styles.addCircle, { backgroundColor: theme.accentSoft }]}
          onPress={onAddPress}
        >
          <Text style={[styles.addCircleText, { color: theme.accent }]}>+</Text>
        </Pressable>
      </View>

      {subscriptions.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={styles.emptyIcon} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            No subscriptions yet
          </Text>
          <Text style={[styles.emptyBody, { color: theme.subtext }]}>
            Add your first subscription to start tracking
          </Text>
          <Pressable
            style={[styles.primaryButton, { backgroundColor: theme.accent }]}
            onPress={onAddPress}
          >
            <Text
              style={[styles.primaryButtonText, { color: theme.buttonText }]}
            >
              Add Subscription
            </Text>
          </Pressable>
        </View>
      ) : (
        <View
          style={[
            styles.renewalCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          {stats.upcoming.map((item) => (
            <View key={item.name} style={styles.renewalRow}>
              <View>
                <Text style={[styles.renewalName, { color: theme.text }]}>
                  {item.name}
                </Text>
                <Text style={[styles.renewalDate, { color: theme.subtext }]}>
                  Renews {item.nextBilling}
                </Text>
              </View>
              <Text style={[styles.renewalPrice, { color: theme.text }]}>
                ${item.price.toFixed(2)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 18,
  },
  weekCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    gap: 12,
  },
  weekTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  weekCell: {
    alignItems: "center",
    gap: 6,
  },
  weekDay: {
    fontSize: 11,
    fontWeight: "600",
  },
  weekDate: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  weekDateText: {
    fontWeight: "700",
  },
  weekDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  heroCard: {
    backgroundColor: "#12131C",
    borderRadius: 24,
    padding: 20,
    shadowColor: "#111827",
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
    elevation: 6,
  },
  heroLabel: {
    color: "#C7D2FE",
    fontWeight: "600",
  },
  heroValue: {
    fontSize: 34,
    fontWeight: "800",
    color: "#FFFFFF",
    marginTop: 6,
  },
  heroDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.12)",
    marginVertical: 16,
  },
  heroFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  heroMetric: {
    gap: 4,
  },
  metricLabel: {
    color: "#A5B4FC",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  metricValue: {
    color: "#F8FAFC",
    fontWeight: "700",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  addCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#E0E7FF",
    alignItems: "center",
    justifyContent: "center",
  },
  addCircleText: {
    color: "#4F46E5",
    fontSize: 22,
    fontWeight: "700",
    marginTop: -1,
  },
  emptyCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
    padding: 24,
    alignItems: "center",
    gap: 10,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#E2E8F0",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  emptyBody: {
    textAlign: "center",
    color: "#64748B",
  },
  primaryButton: {
    marginTop: 8,
    backgroundColor: "#4F46E5",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  renewalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 12,
    shadowColor: "#0F172A",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  renewalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  renewalName: {
    fontWeight: "700",
    color: "#0F172A",
  },
  renewalDate: {
    color: "#64748B",
    marginTop: 4,
  },
  renewalPrice: {
    fontWeight: "700",
    color: "#111827",
  },
});
