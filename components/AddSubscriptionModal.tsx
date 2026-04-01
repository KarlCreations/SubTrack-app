import React, { useMemo, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Subscription, Theme } from "./types";

const SUBSCRIPTION_OPTIONS: {
  name: string;
  category: Subscription["category"];
  logo: any;
}[] = [
  {
    name: "Netflix",
    category: "Entertainment",
    logo: require("../assets/images/netflixLogo.png"),
  },
  {
    name: "Spotify",
    category: "Music",
    logo: require("../assets/images/spotifyLogo.png"),
  },
  {
    name: "Notion",
    category: "Business",
    logo: require("../assets/images/notionLogo.png"),
  },
  {
    name: "Canva Pro",
    category: "Business",
    logo: require("../assets/images/canvaLogo.png"),
  },
  {
    name: "Cloud Storage",
    category: "Utilities",
    logo: require("../assets/images/cloudLogo.png"),
  },
  {
    name: "Discord",
    category: "Entertainment",
    logo: require("../assets/images/discordLogo.png"),
  },
  {
    name: "Claude",
    category: "Business",
    logo: require("../assets/images/claudeLogo.png"),
  },
  {
    name: "Copilot",
    category: "Business",
    logo: require("../assets/images/copilotLogo.png"),
  },
  {
    name: "Cursor",
    category: "Business",
    logo: require("../assets/images/cursoraiLogo.png"),
  },
  {
    name: "OpenAI",
    category: "Business",
    logo: require("../assets/images/OpenAiLogo.png"),
  },
  {
    name: "Google Services",
    category: "Utilities",
    logo: require("../assets/images/googleServicesLogo.png"),
  },
];

type AddSubscriptionModalProps = {
  visible: boolean;
  theme: Theme;
  categories: Subscription["category"][];
  draftName: string;
  draftCategory: Subscription["category"];
  draftPrice: string;
  draftBilling: string;
  draftStatus: "Active" | "Paused";
  isNameDropdownOpen: boolean;
  isDropdownOpen: boolean;
  onClose: () => void;
  onNameChange: (value: string) => void;
  onCategoryChange: (value: Subscription["category"]) => void;
  onPriceChange: (value: string) => void;
  onBillingChange: (value: string) => void;
  onStatusChange: (value: "Active" | "Paused") => void;
  onToggleNameDropdown: () => void;
  onToggleCategoryDropdown: () => void;
  onSubmit: () => void;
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

const getDaysInMonth = (year: number, monthIndex: number) =>
  new Date(year, monthIndex + 1, 0).getDate();

export default function AddSubscriptionModal({
  visible,
  theme,
  categories,
  draftName,
  draftCategory,
  draftPrice,
  draftBilling,
  draftStatus,
  isNameDropdownOpen,
  isDropdownOpen,
  onClose,
  onNameChange,
  onCategoryChange,
  onPriceChange,
  onBillingChange,
  onStatusChange,
  onToggleNameDropdown,
  onToggleCategoryDropdown,
  onSubmit,
}: AddSubscriptionModalProps) {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const today = new Date();
  const [pickerMonth, setPickerMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const monthLabel = pickerMonth.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
  const daysInMonth = getDaysInMonth(
    pickerMonth.getFullYear(),
    pickerMonth.getMonth(),
  );
  const firstDay = new Date(
    pickerMonth.getFullYear(),
    pickerMonth.getMonth(),
    1,
  ).getDay();
  const mondayFirstOffset = (firstDay + 6) % 7;
  const calendarCells = useMemo(
    () => [
      ...Array.from({ length: mondayFirstOffset }, () => null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ],
    [daysInMonth, mondayFirstOffset],
  );

  const selectedDay = useMemo(() => {
    const [monthToken, dayToken] = draftBilling.split(" ");
    const monthIndex = monthMap[monthToken];
    const dayNumber = Number(dayToken);
    if (Number.isNaN(dayNumber) || monthIndex === undefined) {
      return null;
    }
    if (
      monthIndex === pickerMonth.getMonth() &&
      pickerMonth.getFullYear() === today.getFullYear()
    ) {
      return dayNumber;
    }
    return null;
  }, [draftBilling, pickerMonth, today]);

  const handleMonthChange = (direction: "prev" | "next") => {
    setPickerMonth((prev) => {
      const next = new Date(prev);
      next.setMonth(prev.getMonth() + (direction === "next" ? 1 : -1));
      return new Date(next.getFullYear(), next.getMonth(), 1);
    });
  };

  const selectedLogo = SUBSCRIPTION_OPTIONS.find(
    (option) => option.name === draftName,
  )?.logo;

  return (
    <Modal animationType="slide" transparent visible={visible}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: "padding", android: undefined })}
        style={styles.modalOverlay}
      >
        <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Add Subscription
            </Text>
            <Pressable
              style={[styles.modalClose, { backgroundColor: theme.input }]}
              onPress={onClose}
            >
              <Text style={[styles.modalCloseText, { color: theme.subtext }]}>
                Close
              </Text>
            </Pressable>
          </View>
          <View style={styles.modalField}>
            <Text style={[styles.modalLabel, { color: theme.subtext }]}>
              Name
            </Text>
            <View>
              <Pressable
                style={[
                  styles.dropdownTrigger,
                  styles.nameTriggerRow,
                  {
                    backgroundColor: theme.input,
                    borderColor: theme.border,
                  },
                ]}
                onPress={onToggleNameDropdown}
              >
                {draftName ? (
                  <View style={styles.nameTriggerContent}>
                    {selectedLogo ? (
                      <Image
                        source={selectedLogo}
                        style={styles.nameOptionImage}
                      />
                    ) : null}
                    <Text style={{ color: theme.text }}>{draftName}</Text>
                  </View>
                ) : (
                  <Text style={{ color: theme.muted }}>
                    Select subscription ▼
                  </Text>
                )}
              </Pressable>
              {isNameDropdownOpen && (
                <View
                  style={[
                    styles.dropdownMenu,
                    styles.nameDropdownMenu,
                    {
                      backgroundColor: theme.card,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <ScrollView
                    contentContainerStyle={styles.nameDropdownContent}
                    showsVerticalScrollIndicator={false}
                  >
                    {SUBSCRIPTION_OPTIONS.map((option) => (
                      <Pressable
                        key={option.name}
                        style={styles.nameOptionRow}
                        onPress={() => {
                          onNameChange(option.name);
                          onCategoryChange(option.category);
                          onToggleNameDropdown();
                        }}
                      >
                        <Image
                          source={option.logo}
                          style={styles.nameOptionImage}
                        />
                        <Text
                          style={[styles.nameOptionText, { color: theme.text }]}
                        >
                          {option.name}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>
          </View>
          <View style={styles.modalFieldRow}>
            <View style={styles.modalFieldHalf}>
              <Text style={[styles.modalLabel, { color: theme.subtext }]}>
                Monthly price
              </Text>
              <TextInput
                value={draftPrice}
                onChangeText={onPriceChange}
                placeholder="9.99"
                keyboardType="decimal-pad"
                placeholderTextColor={theme.muted}
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: theme.input,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
              />
            </View>
          </View>
          <View style={styles.modalField}>
            <Text style={[styles.modalLabel, { color: theme.subtext }]}>
              Next billing
            </Text>
            <Pressable
              style={[
                styles.modalInput,
                styles.dateTrigger,
                {
                  backgroundColor: theme.input,
                  borderColor: theme.border,
                },
              ]}
              onPress={() => setIsDatePickerOpen((prev) => !prev)}
            >
              <Text style={{ color: draftBilling ? theme.text : theme.muted }}>
                {draftBilling || "Select date ▼"}
              </Text>
            </Pressable>
            {isDatePickerOpen && (
              <View
                style={[
                  styles.datePickerCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.border,
                  },
                ]}
              >
                <View style={styles.datePickerHeader}>
                  <Pressable
                    style={[
                      styles.monthNavButton,
                      { backgroundColor: theme.input },
                    ]}
                    onPress={() => handleMonthChange("prev")}
                  >
                    <Text style={[styles.monthNavText, { color: theme.text }]}>
                      ‹
                    </Text>
                  </Pressable>
                  <Text
                    style={[styles.datePickerTitle, { color: theme.text }]}
                  >
                    {monthLabel}
                  </Text>
                  <Pressable
                    style={[
                      styles.monthNavButton,
                      { backgroundColor: theme.input },
                    ]}
                    onPress={() => handleMonthChange("next")}
                  >
                    <Text style={[styles.monthNavText, { color: theme.text }]}>
                      ›
                    </Text>
                  </Pressable>
                </View>
                <View style={styles.datePickerWeekRow}>
                  {["M", "T", "W", "TH", "F", "ST", "SN"].map((day) => (
                    <Text
                      key={day}
                      style={[styles.datePickerWeekday, { color: theme.muted }]}
                    >
                      {day}
                    </Text>
                  ))}
                </View>
                <View style={styles.datePickerGrid}>
                  {calendarCells.map((day, index) => {
                    if (!day) {
                      return (
                        <View
                          key={`empty-${index}`}
                          style={styles.datePickerCell}
                        />
                      );
                    }
                    const isSelected = day === selectedDay;
                    return (
                      <Pressable
                        key={`day-${day}`}
                        style={[
                          styles.datePickerCell,
                          isSelected && {
                            backgroundColor: theme.accentSoft,
                            borderColor: theme.accent,
                          },
                        ]}
                        onPress={() => {
                          const nextDate = new Date(
                            pickerMonth.getFullYear(),
                            pickerMonth.getMonth(),
                            day,
                          );
                          onBillingChange(formatMonthDay(nextDate));
                          setIsDatePickerOpen(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.datePickerCellText,
                            {
                              color: isSelected ? theme.accent : theme.text,
                            },
                          ]}
                        >
                          {day}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          </View>
          <View style={styles.modalFieldRow}>
            <Pressable
              style={[
                styles.statusChoice,
                draftStatus === "Active" && styles.statusChoiceActive,
                draftStatus === "Active" && {
                  backgroundColor: theme.accentSoft,
                },
              ]}
              onPress={() => onStatusChange("Active")}
            >
              <Text
                style={[
                  styles.statusChoiceText,
                  { color: theme.subtext },
                  draftStatus === "Active" && styles.statusChoiceTextActive,
                  draftStatus === "Active" && { color: theme.accent },
                ]}
              >
                Active
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.statusChoice,
                draftStatus === "Paused" && styles.statusChoiceActive,
                draftStatus === "Paused" && {
                  backgroundColor: theme.accentSoft,
                },
              ]}
              onPress={() => onStatusChange("Paused")}
            >
              <Text
                style={[
                  styles.statusChoiceText,
                  { color: theme.subtext },
                  draftStatus === "Paused" && styles.statusChoiceTextActive,
                  draftStatus === "Paused" && { color: theme.accent },
                ]}
              >
                Paused
              </Text>
            </Pressable>
          </View>
          <Pressable
            style={[styles.modalSubmit, { backgroundColor: theme.accent }]}
            onPress={onSubmit}
          >
            <Text style={[styles.modalSubmitText, { color: theme.buttonText }]}>
              Add subscription
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.4)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    gap: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  modalClose: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
  },
  modalCloseText: {
    color: "#475569",
    fontWeight: "600",
  },
  modalField: {
    gap: 6,
  },
  modalFieldRow: {
    flexDirection: "row",
    gap: 12,
  },
  modalFieldHalf: {
    flex: 1,
    gap: 6,
  },
  modalLabel: {
    color: "#475569",
    fontWeight: "600",
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#F8FAFC",
    color: "#0F172A",
  },
  dateTrigger: {
    justifyContent: "center",
  },
  statusChoice: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
  },
  statusChoiceActive: {
    backgroundColor: "#E0E7FF",
  },
  statusChoiceText: {
    color: "#475569",
    fontWeight: "600",
  },
  statusChoiceTextActive: {
    color: "#4F46E5",
  },
  modalSubmit: {
    marginTop: 4,
    backgroundColor: "#4F46E5",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  modalSubmitText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  datePickerCard: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 5,
  },
  datePickerTitle: {
    fontSize: 13,
    fontWeight: "700",
  },
  datePickerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  monthNavButton: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  monthNavText: {
    fontSize: 16,
    fontWeight: "700",
  },
  datePickerWeekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  datePickerWeekday: {
    width: "14.285%",
    textAlign: "center",
    fontSize: 11,
    fontWeight: "600",
  },
  datePickerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
    justifyContent: "flex-start",
  },
  datePickerCell: {
    width: "14.285%",
    aspectRatio: 1,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  datePickerCellText: {
    fontSize: 11,
    fontWeight: "600",
  },
  dropdownTrigger: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#F8FAFC",
    color: "#0F172A",
  },
  dropdownMenu: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    marginTop: 4,
    zIndex: 10,
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  nameDropdownMenu: {
    maxHeight: 210,
    overflow: "hidden",
  },
  nameDropdownContent: {
    paddingVertical: 4,
  },
  nameTriggerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  nameTriggerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  nameOptionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  nameOptionImage: {
    width: 22,
    height: 22,
    borderRadius: 6,
  },
  nameOptionText: {
    fontWeight: "600",
  },
});
