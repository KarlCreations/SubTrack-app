import React, { useMemo, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Subscription, Theme } from "../components/types";

type InsightsPanelProps = {
  subscriptions: Subscription[];
  theme: Theme;
};

const categoryColors: Record<string, string> = {
  Business: "#6366F1",
  Entertainment: "#F97316",
  Music: "#22C55E",
  Utilities: "#0EA5E9",
};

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

const formatMonthDay = (date: Date) => {
  const month = date.toLocaleString("en-US", { month: "short" });
  const day = String(date.getDate()).padStart(2, "0");
  return `${month} ${day}`;
};

const formatMonthYear = (date: Date) =>
  date.toLocaleString("en-US", { month: "long", year: "numeric" });

const getDaysInMonth = (year: number, monthIndex: number) =>
  new Date(year, monthIndex + 1, 0).getDate();

export default function InsightsPanel({
  subscriptions,
  theme,
}: InsightsPanelProps) {
  const isDarkTheme = theme.background === "#0B1220";
  const calendarSurface = isDarkTheme ? "#2D2F33" : "#1F2937";
  const calendarCell = isDarkTheme ? "#3A3D42" : "#2A2E36";
  const calendarText = isDarkTheme ? "#E2E8F0" : "#E5E7EB";
  const calendarMuted = isDarkTheme ? "#9CA3AF" : "#9CA3AF";

  const topCategory = useMemo(() => {
    const counts = subscriptions.reduce<Record<string, number>>((acc, item) => {
      acc[item.category] = (acc[item.category] ?? 0) + 1;
      return acc;
    }, {});

    return (
      Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Business"
    );
  }, [subscriptions]);

  const totalSpend = useMemo(
    () => subscriptions.reduce((sum, item) => sum + item.price, 0),
    [subscriptions],
  );

  const chartData = useMemo(() => {
    const totals = subscriptions.reduce<Record<string, number>>((acc, item) => {
      acc[item.category] = (acc[item.category] ?? 0) + item.price;
      return acc;
    }, {});

    const entries = Object.entries(totals)
      .map(([label, value]) => ({
        label,
        value,
        color: categoryColors[label] ?? "#94A3B8",
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 4);

    if (entries.length === 0) {
      return [
        { label: "Business", value: 12, color: categoryColors.Business },
        { label: "Music", value: 9, color: categoryColors.Music },
        {
          label: "Entertainment",
          value: 16,
          color: categoryColors.Entertainment,
        },
        { label: "Utilities", value: 6, color: categoryColors.Utilities },
      ];
    }

    return entries;
  }, [subscriptions]);

  const maxValue = Math.max(...chartData.map((item) => item.value), 1);

  const today = new Date();
  const [calendarDate, setCalendarDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const calendarYear = calendarDate.getFullYear();
  const calendarMonth = calendarDate.getMonth();
  const monthLabel = formatMonthYear(calendarDate);
  const daysInMonth = getDaysInMonth(calendarYear, calendarMonth);
  const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();
  const mondayFirstOffset = (firstDay + 6) % 7;
  const calendarCells = [
    ...Array.from({ length: mondayFirstOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  const handleMonthChange = (direction: "prev" | "next") => {
    setCalendarDate((prev) => {
      const next = new Date(prev);
      next.setMonth(prev.getMonth() + (direction === "next" ? 1 : -1));
      return new Date(next.getFullYear(), next.getMonth(), 1);
    });
  };

  const upcomingPayments = useMemo(() => {
    const year = new Date().getFullYear();
    const parsed = subscriptions
      .map((item) => {
        const [monthToken, dayToken] = item.nextBilling.split(" ");
        const monthIndex = monthMap[monthToken] ?? 0;
        const dayNumber = Number(dayToken) || 1;
        const date = new Date(year, monthIndex, dayNumber);

        return {
          name: item.name,
          price: item.price,
          color:
            logoMap[item.name]?.color ??
            categoryColors[item.category] ??
            "#64748B",
          logo: logoMap[item.name]?.logo,
          label: logoMap[item.name]?.label ?? item.name.charAt(0).toUpperCase(),
          date,
          dateLabel: formatMonthDay(date),
        };
      })
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    return parsed;
  }, [subscriptions]);

  const upcomingByDate = useMemo(() => {
    return upcomingPayments.reduce<Record<string, typeof upcomingPayments>>(
      (acc, item) => {
        if (!acc[item.dateLabel]) {
          acc[item.dateLabel] = [];
        }
        acc[item.dateLabel].push(item);
        return acc;
      },
      {},
    );
  }, [upcomingPayments]);

  const paymentsByDay = useMemo(() => {
    return upcomingPayments.reduce<Record<number, typeof upcomingPayments>>(
      (acc, item) => {
        if (
          item.date.getFullYear() !== calendarYear ||
          item.date.getMonth() !== calendarMonth
        ) {
          return acc;
        }
        const day = item.date.getDate();
        if (!acc[day]) {
          acc[day] = [];
        }
        acc[day].push(item);
        return acc;
      },
      {},
    );
  }, [upcomingPayments, calendarMonth, calendarYear]);

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>Insights</Text>
      <View style={[styles.calendarCard, { backgroundColor: calendarSurface }]}>
        <View style={styles.calendarHeaderRow}>
          <View>
            <Text style={[styles.calendarTitle, { color: calendarText }]}>
              Next payments calendar
            </Text>
            <View style={styles.calendarMonthRow}>
              <Pressable
                style={[
                  styles.calendarNavButton,
                  { backgroundColor: calendarCell },
                ]}
                onPress={() => handleMonthChange("prev")}
              >
                <Text
                  style={[styles.calendarNavText, { color: calendarText }]}
                >
                  ‹
                </Text>
              </Pressable>
              <Text
                style={[styles.calendarSubtitle, { color: calendarMuted }]}
              >
                {monthLabel}
              </Text>
              <Pressable
                style={[
                  styles.calendarNavButton,
                  { backgroundColor: calendarCell },
                ]}
                onPress={() => handleMonthChange("next")}
              >
                <Text
                  style={[styles.calendarNavText, { color: calendarText }]}
                >
                  ›
                </Text>
              </Pressable>
            </View>
          </View>
          <View style={[styles.calendarPill, { backgroundColor: "#111827" }]}>
            <Text style={[styles.calendarPillText, { color: calendarText }]}>
              Upcoming
            </Text>
          </View>
        </View>
        <View style={styles.calendarWeekRow}>
          {["M", "T", "W", "TH", "F", "ST", "SN"].map((day) => (
            <Text
              key={day}
              style={[styles.calendarWeekday, { color: calendarMuted }]}
            >
              {day}
            </Text>
          ))}
        </View>
        <View style={styles.calendarGrid}>
          {calendarCells.map((day, index) => {
            if (!day) {
              return (
                <View key={`empty-${index}`} style={styles.calendarCell} />
              );
            }
            const dayItems = paymentsByDay[day] ?? [];
            return (
              <View
                key={`day-${day}`}
                style={[
                  styles.calendarCell,
                  { backgroundColor: calendarCell },
                  dayItems.length > 0 && { backgroundColor: "#3C4046" },
                ]}
              >
                <Text
                  style={[styles.calendarDayText, { color: calendarMuted }]}
                >
                  {day}
                </Text>
                {dayItems.length > 0 && (
                  <View
                    style={[
                      styles.calendarIcon,
                      {
                        backgroundColor: dayItems[0].logo
                          ? "#fbfdff"
                          : dayItems[0].color,
                      },
                    ]}
                  >
                    {dayItems[0].logo ? (
                      <Image
                        source={dayItems[0].logo}
                        style={styles.calendarLogo}
                      />
                    ) : (
                      <Text style={styles.calendarIconText}>
                        {dayItems[0].label}
                      </Text>
                    )}
                  </View>
                )}
                {dayItems.length > 1 && (
                  <Text style={[styles.calendarMore, { color: calendarMuted }]}>
                    +{dayItems.length - 1}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
        <View style={styles.calendarList}>
          {Object.entries(upcomingByDate).map(([dateLabel, items]) => (
            <View key={dateLabel} style={styles.calendarRow}>
              <View
                style={[
                  styles.calendarDateBadge,
                  { backgroundColor: "#111827" },
                ]}
              >
                <Text
                  style={[styles.calendarDateText, { color: calendarText }]}
                >
                  {dateLabel}
                </Text>
              </View>
              <View style={styles.calendarItems}>
                {items.map((item) => (
                  <View key={item.name} style={styles.calendarItem}>
                    <View style={styles.calendarItemLeft}>
                      <View
                        style={[
                          styles.calendarMiniLogo,
                          {
                            backgroundColor: item.logo ? "#ffffff" : item.color,
                          },
                        ]}
                      >
                        {item.logo ? (
                          <Image
                            source={item.logo}
                            style={styles.calendarMiniImage}
                          />
                        ) : (
                          <Text style={styles.calendarMiniText}>
                            {item.label}
                          </Text>
                        )}
                      </View>
                      <Text
                        style={[styles.calendarName, { color: calendarText }]}
                      >
                        {item.name}
                      </Text>
                    </View>
                    <Text
                      style={[styles.calendarPrice, { color: calendarMuted }]}
                    >
                      ${item.price.toFixed(2)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      </View>
      <View
        style={[
          styles.chartCard,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <View style={styles.chartHeader}>
          <View>
            <Text style={[styles.chartTitle, { color: theme.subtext }]}>
              Monthly spend by category
            </Text>
            <Text style={[styles.chartSubtitle, { color: theme.muted }]}>
              Last 30 days
            </Text>
          </View>
          <View
            style={[styles.totalBadge, { backgroundColor: theme.accentSoft }]}
          >
            <Text style={[styles.totalBadgeText, { color: theme.accent }]}>
              ${totalSpend.toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={styles.chartGrid}>
          {[0, 1, 2].map((line) => (
            <View
              key={line}
              style={[styles.chartGridLine, { backgroundColor: theme.border }]}
            />
          ))}
        </View>
        <View style={styles.chartBars}>
          {chartData.map((item) => {
            const barHeight = (item.value / maxValue) * 90 + 12;
            return (
              <View key={item.label} style={styles.chartBarItem}>
                <Text style={[styles.chartValue, { color: theme.subtext }]}>
                  ${item.value.toFixed(2)}
                </Text>
                <View
                  style={[
                    styles.chartBarTrack,
                    { backgroundColor: theme.input },
                  ]}
                >
                  <View
                    style={[
                      styles.chartBarFill,
                      { height: barHeight, backgroundColor: item.color },
                    ]}
                  />
                </View>
                <Text style={[styles.chartLabel, { color: theme.subtext }]}>
                  {item.label}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
      <View
        style={[
          styles.insightCard,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.insightTitle, { color: theme.subtext }]}>
          Top category
        </Text>
        <Text style={[styles.insightValue, { color: theme.text }]}>
          {topCategory} tools
        </Text>
        <Text style={[styles.insightBody, { color: theme.subtext }]}>
          Consider switching to annual billing for deeper savings.
        </Text>
      </View>
      <View
        style={[
          styles.insightCard,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.insightTitle, { color: theme.subtext }]}>
          Opportunities
        </Text>
        <Text style={[styles.insightValue, { color: theme.text }]}>
          $9.99 potential savings
        </Text>
        <Text style={[styles.insightBody, { color: theme.subtext }]}>
          Pause Canva Pro when work slows down.
        </Text>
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
  chartCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 16,
    shadowColor: "#0F172A",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  chartSubtitle: {
    marginTop: 4,
    color: "#94A3B8",
    fontSize: 12,
  },
  totalBadge: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  totalBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#4F46E5",
  },
  chartGrid: {
    gap: 6,
  },
  chartGridLine: {
    height: 1,
    backgroundColor: "#E2E8F0",
    opacity: 0.6,
  },
  chartBars: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 150,
  },
  chartBarItem: {
    alignItems: "center",
    flex: 1,
    gap: 6,
  },
  chartValue: {
    fontSize: 11,
    color: "#64748B",
  },
  chartBarTrack: {
    width: 26,
    height: 120,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  chartBarFill: {
    width: "100%",
    borderRadius: 12,
  },
  chartLabel: {
    fontSize: 11,
    color: "#475569",
    textAlign: "center",
  },
  insightCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 8,
    shadowColor: "#0F172A",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  insightValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  insightBody: {
    color: "#64748B",
  },
  calendarCard: {
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    gap: 12,
  },
  calendarTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  calendarSubtitle: {
    fontSize: 12,
  },
  calendarHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  calendarMonthRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  calendarNavButton: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarNavText: {
    fontSize: 16,
    fontWeight: "700",
  },
  calendarPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  calendarPillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  calendarWeekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  calendarWeekday: {
    width: "13.285%",
    textAlign: "center",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -3,
  },
  calendarCell: {
    width: "13.285%",
    minHeight: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
    paddingVertical: 6,
    marginLeft: 3.2,
  },
  calendarDayText: {
    fontSize: 11,
    fontWeight: "600",
    position: "absolute",
    bottom: 6,
    right: 8,
  },
  calendarIcon: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarLogo: {
    width: 18,
    height: 18,
    borderRadius: 6,
  },
  calendarIconText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  calendarMore: {
    position: "absolute",
    top: 6,
    right: 8,
    fontSize: 10,
    fontWeight: "600",
  },
  calendarList: {
    gap: 12,
    marginTop: 8,
  },
  calendarRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  calendarDateBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  calendarDateText: {
    fontSize: 12,
    fontWeight: "700",
  },
  calendarItems: {
    flex: 1,
    gap: 6,
  },
  calendarItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  calendarItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  calendarMiniLogo: {
    width: 22,
    height: 22,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarMiniImage: {
    width: 14,
    height: 14,
    borderRadius: 4,
  },
  calendarMiniText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  calendarName: {
    fontWeight: "600",
  },
  calendarPrice: {
    fontWeight: "600",
  },
});
