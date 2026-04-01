import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AddSubscriptionModal from "../components/AddSubscriptionModal";
import AppFooter from "../components/AppFooter";
import { Subscription, TabKey, Theme } from "../components/types";
import { supabase } from "../lib/supabase";
import DashboardPanel from "../screens/DashboardPanel";
import InsightsPanel from "../screens/InsightsPanel";
import LoginPanel from "../screens/LoginPanel";
import SettingsPanel from "../screens/SettingsPanel";
import SplashScreen, { AuthBackground } from "../screens/SplashScreen";
import SubscriptionList from "../screens/SubscriptionList";

const STORAGE_KEY = "subs_track_state_v1";

const defaultSubscriptions: Subscription[] = [
  {
    name: "Netflix",
    category: "Entertainment",
    price: 15.99,
    nextBilling: "Mar 28",
    status: "Active",
  },
  {
    name: "Spotify",
    category: "Music",
    price: 9.99,
    nextBilling: "Apr 02",
    status: "Active",
  },
  {
    name: "Notion",
    category: "Business",
    price: 12.0,
    nextBilling: "Mar 25",
    status: "Active",
  },
  {
    name: "Canva Pro",
    category: "Business",
    price: 14.99,
    nextBilling: "Apr 10",
    status: "Paused",
  },
  {
    name: "Cloud Storage",
    category: "Utilities",
    price: 5.99,
    nextBilling: "Apr 01",
    status: "Active",
  },
];

const tabs: { key: TabKey; label: string }[] = [
  { key: "dashboard", label: "Dashboard" },
  { key: "subscriptions", label: "Subscriptions" },
  { key: "insights", label: "Insights" },
  { key: "settings", label: "Settings" },
];

const CATEGORY_OPTIONS: Subscription["category"][] = [
  "Entertainment",
  "Music",
  "Business",
  "Utilities",
];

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

const DEFAULT_SUBSCRIPTION_FORM = {
  name: "",
  category: "Entertainment" as Subscription["category"],
  price: "",
  nextBilling: "",
  status: "Active" as const,
};

const lightTheme: Theme = {
  background: "#F5F6FB",
  card: "#FFFFFF",
  text: "#0F172A",
  subtext: "#64748B",
  border: "#E2E8F0",
  accent: "#4F46E5",
  accentSoft: "#E0E7FF",
  muted: "#94A3B8",
  input: "#F8FAFC",
  button: "#111827",
  buttonText: "#F9FAFB",
  warning: "#FEF3C7",
  danger: "#FEE2E2",
};

const darkTheme: Theme = {
  background: "#0B1220",
  card: "#111827",
  text: "#F8FAFC",
  subtext: "#94A3B8",
  border: "#1F2937",
  accent: "#8B5CF6",
  accentSoft: "#312E81",
  muted: "#64748B",
  input: "#0F172A",
  button: "#8B5CF6",
  buttonText: "#0B1220",
  warning: "#92400E",
  danger: "#7F1D1D",
};

type StoredState = {
  email: string;
  subscriptions: Subscription[];
  activeTab: TabKey;
  isDarkMode: boolean;
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [subscriptions, setSubscriptions] =
    useState<Subscription[]>(defaultSubscriptions);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profileName, setProfileName] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showSplash, setShowSplash] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [draftName, setDraftName] = useState(DEFAULT_SUBSCRIPTION_FORM.name);
  const [draftCategory, setDraftCategory] = useState(
    DEFAULT_SUBSCRIPTION_FORM.category,
  );
  const [draftPrice, setDraftPrice] = useState(DEFAULT_SUBSCRIPTION_FORM.price);
  const [draftBilling, setDraftBilling] = useState(
    DEFAULT_SUBSCRIPTION_FORM.nextBilling,
  );
  const [draftStatus, setDraftStatus] = useState<"Active" | "Paused">(
    DEFAULT_SUBSCRIPTION_FORM.status,
  );
  const [editDraft, setEditDraft] = useState<Subscription | null>(null);
  const [editKey, setEditKey] = useState<string | null>(null);
  const [isNameDropdownOpen, setIsNameDropdownOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const resetAddForm = () => {
    setDraftName(DEFAULT_SUBSCRIPTION_FORM.name);
    setDraftCategory(DEFAULT_SUBSCRIPTION_FORM.category);
    setDraftPrice(DEFAULT_SUBSCRIPTION_FORM.price);
    setDraftBilling(DEFAULT_SUBSCRIPTION_FORM.nextBilling);
    setDraftStatus(DEFAULT_SUBSCRIPTION_FORM.status);
    setIsNameDropdownOpen(false);
    setIsDropdownOpen(false);
  };
  const openAddPanel = () => {
    resetAddForm();
    setIsAddOpen(true);
  };
  const splashTranslate = useRef(new Animated.Value(24)).current;
  const splashOpacity = useRef(new Animated.Value(0)).current;
  const splashBg = useRef(new Animated.Value(0)).current;
  const theme = isDarkMode ? darkTheme : lightTheme;
  const splashTheme = lightTheme;
  const authTheme = splashTheme;
  const profileLabel =
    (profileName?.trim() || (email ? email.split("@")[0] : ""))
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "S";

  useEffect(() => {
    let isMounted = true;

    const loadState = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) {
          return;
        }
        const parsed = JSON.parse(raw) as StoredState;
        if (isMounted) {
          setEmail(parsed.email ?? "");
          setSubscriptions(parsed.subscriptions ?? defaultSubscriptions);
          setActiveTab(parsed.activeTab ?? "dashboard");
          setIsDarkMode(Boolean(parsed.isDarkMode));
        }
      } catch (error) {
        console.warn("Failed to load saved state", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadState();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.warn("Failed to load session", error);
      }
      if (!isMounted) return;
      setIsLoggedIn(Boolean(data.session));
      setEmail(data.session?.user?.email ?? "");
      setProfileName(data.session?.user?.user_metadata?.full_name ?? "");
      setIsAuthReady(true);
    };

    loadSession();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(Boolean(session));
      setEmail(session?.user?.email ?? "");
      setProfileName(session?.user?.user_metadata?.full_name ?? "");
      setAuthError(null);
    });

    return () => {
      isMounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      setShowSplash(false);
      return;
    } else {
      setShowSplash(true);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) {
      setIsAddOpen(false);
      setIsEditOpen(false);
      setIsNameDropdownOpen(false);
      setIsDropdownOpen(false);
    }
  }, [isLoggedIn]);

  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleEdit = (item: Subscription) => {
    setEditDraft({ ...item });
    setEditKey(item.name);
    setIsEditOpen(true);
  };

  const handleDelete = (item: Subscription) => {
    setSubscriptions((prev) => prev.filter((sub) => sub.name !== item.name));
  };

  const handleToggleStatus = (item: Subscription) => {
    setSubscriptions((prev) =>
      prev.map((sub) =>
        sub.name === item.name
          ? {
              ...sub,
              status: sub.status === "Active" ? "Paused" : "Active",
            }
          : sub,
      ),
    );
  };

  const handleMarkPaid = (item: Subscription) => {
    const [monthToken, dayToken] = item.nextBilling.split(" ");
    const monthIndex = monthMap[monthToken];
    const dayNumber = Number(dayToken);
    if (monthIndex === undefined || Number.isNaN(dayNumber)) {
      return;
    }
    const now = new Date();
    const baseDate = new Date(now.getFullYear(), monthIndex, dayNumber);
    baseDate.setMonth(baseDate.getMonth() + 1);
    const nextBilling = formatMonthDay(baseDate);
    setSubscriptions((prev) =>
      prev.map((sub) =>
        sub.name === item.name ? { ...sub, nextBilling } : sub,
      ),
    );
  };

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const persistState = async () => {
      const payload: StoredState = {
        email,
        subscriptions,
        activeTab,
        isDarkMode,
      };

      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (error) {
        console.warn("Failed to persist state", error);
      }
    };

    persistState();
  }, [email, subscriptions, activeTab, isDarkMode, isLoading]);

  useEffect(() => {
    if (!showSplash) {
      return;
    }
    splashTranslate.setValue(24);
    splashOpacity.setValue(0);
    splashBg.setValue(0);
    Animated.parallel([
      Animated.timing(splashTranslate, {
        toValue: 0,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(splashOpacity, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
      Animated.timing(splashBg, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  }, [showSplash, splashOpacity, splashTranslate, splashBg]);

  if (isLoading || !isAuthReady) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: theme.background }]}
      >
        <View style={styles.loading}>
          <Text style={[styles.loadingText, { color: theme.subtext }]}>
            Loading your workspace...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
    >
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      {!isLoggedIn ? (
        <View style={styles.authShell}>
          <AuthBackground
            theme={authTheme}
            blurred={!showSplash}
            bgProgress={splashBg}
          />
          {showSplash ? (
            <SplashScreen
              theme={splashTheme}
              translateY={splashTranslate}
              opacity={splashOpacity}
              onGetStarted={() => setShowSplash(false)}
            />
          ) : (
            <LoginPanel
              theme={authTheme}
              email={email}
              password={password}
              onEmailChange={setEmail}
              onPasswordChange={setPassword}
              authError={authError}
              onLogin={async (nextEmail, nextPassword) => {
                setAuthError(null);
                const { error } = await supabase.auth.signInWithPassword({
                  email: nextEmail,
                  password: nextPassword,
                });
                if (error) {
                  setAuthError(error.message);
                  return error.message;
                }
                setPassword("");
                return null;
              }}
              onSignup={async (nextEmail, nextPassword, fullName) => {
                setAuthError(null);
                const { error } = await supabase.auth.signUp({
                  email: nextEmail,
                  password: nextPassword,
                  options: {
                    data: {
                      full_name: fullName,
                    },
                  },
                });
                if (error) {
                  setAuthError(error.message);
                  return error.message;
                }
                setPassword("");
                return null;
              }}
            />
          )}
        </View>
      ) : (
        <View style={styles.appShell}>
          <View style={styles.topBar}>
            <View>
              <Text style={[styles.topTitle, { color: theme.text }]}>
                {tabs.find((tab) => tab.key === activeTab)?.label ??
                  "Dashboard"}
              </Text>
              <Text style={[styles.topSubtitle, { color: theme.subtext }]}>
                Your subscription overview
              </Text>
            </View>
            <View style={styles.topActions}>
              <Pressable
                style={[
                  styles.profileChip,
                  { backgroundColor: theme.accentSoft },
                ]}
                onPress={() => setActiveTab("settings")}
              >
                <Text style={[styles.profileChipText, { color: theme.accent }]}>
                  {profileLabel}
                </Text>
              </Pressable>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.content}>
            {activeTab === "dashboard" && (
              <DashboardPanel
                subscriptions={subscriptions}
                theme={theme}
                onAddPress={openAddPanel}
              />
            )}
            {activeTab === "subscriptions" && (
              <SubscriptionList
                subscriptions={subscriptions}
                theme={theme}
                onEdit={handleEdit}
                onToggleStatus={handleToggleStatus}
                onMarkPaid={handleMarkPaid}
                onDelete={handleDelete}
              />
            )}
            {activeTab === "insights" && (
              <InsightsPanel subscriptions={subscriptions} theme={theme} />
            )}
            {activeTab === "settings" && (
              <SettingsPanel
                email={email}
                fullName={profileName}
                theme={theme}
                isDarkMode={isDarkMode}
                onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
                onLogout={async () => {
                  await supabase.auth.signOut();
                }}
              />
            )}
          </ScrollView>

          <AppFooter
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onAddPress={openAddPanel}
            theme={theme}
          />
        </View>
      )}

      <AddSubscriptionModal
        visible={isAddOpen}
        theme={theme}
        categories={CATEGORY_OPTIONS}
        draftName={draftName}
        draftCategory={draftCategory}
        draftPrice={draftPrice}
        draftBilling={draftBilling}
        draftStatus={draftStatus}
        isNameDropdownOpen={isNameDropdownOpen}
        isDropdownOpen={isDropdownOpen}
        onClose={() => setIsAddOpen(false)}
        onNameChange={setDraftName}
        onCategoryChange={setDraftCategory}
        onPriceChange={setDraftPrice}
        onBillingChange={setDraftBilling}
        onStatusChange={setDraftStatus}
        onToggleNameDropdown={() => setIsNameDropdownOpen((prev) => !prev)}
        onToggleCategoryDropdown={() => setIsDropdownOpen((prev) => !prev)}
        onSubmit={() => {
          const price = Number(draftPrice);
          if (!draftName.trim() || Number.isNaN(price)) {
            return;
          }
          const nextBilling = draftBilling.trim() || "Apr 01";
          const normalizedCategory = CATEGORY_OPTIONS.includes(
            draftCategory.trim() as Subscription["category"],
          )
            ? (draftCategory.trim() as Subscription["category"])
            : "Utilities";
          setSubscriptions((prev) => [
            {
              name: draftName.trim(),
              category: normalizedCategory,
              price,
              nextBilling,
              status: draftStatus,
            },
            ...prev,
          ]);
          resetAddForm();
          setIsAddOpen(false);
          setActiveTab("subscriptions");
        }}
      />
      <Modal visible={isEditOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard2, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle2, { color: theme.text }]}>
              Edit subscription
            </Text>

            <TextInput
              value={editDraft?.name ?? ""}
              onChangeText={(text) =>
                setEditDraft((prev) => (prev ? { ...prev, name: text } : prev))
              }
              placeholder="Name"
              placeholderTextColor={theme.muted}
              style={[
                styles.modalInput2,
                {
                  backgroundColor: theme.input,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
            />

            <TextInput
              value={String(editDraft?.price ?? "")}
              onChangeText={(text) =>
                setEditDraft((prev) =>
                  prev ? { ...prev, price: Number(text) || 0 } : prev,
                )
              }
              placeholder="Price"
              keyboardType="numeric"
              placeholderTextColor={theme.muted}
              style={[
                styles.modalInput2,
                {
                  backgroundColor: theme.input,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
            />

            <TextInput
              value={editDraft?.nextBilling ?? ""}
              onChangeText={(text) =>
                setEditDraft((prev) =>
                  prev ? { ...prev, nextBilling: text } : prev,
                )
              }
              placeholder="Next billing"
              placeholderTextColor={theme.muted}
              style={[
                styles.modalInput2,
                {
                  backgroundColor: theme.input,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
            />

            <View style={styles.modalFieldRow}>
              <Pressable
                style={[
                  styles.statusChoice,
                  editDraft?.status === "Active" && styles.statusChoiceActive,
                  editDraft?.status === "Active" && {
                    backgroundColor: theme.accentSoft,
                  },
                ]}
                onPress={() =>
                  setEditDraft((prev) =>
                    prev ? { ...prev, status: "Active" } : prev,
                  )
                }
              >
                <Text
                  style={[
                    styles.statusChoiceText,
                    { color: theme.subtext },
                    editDraft?.status === "Active" &&
                      styles.statusChoiceTextActive,
                    editDraft?.status === "Active" && { color: theme.accent },
                  ]}
                >
                  Active
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.statusChoice,
                  editDraft?.status === "Paused" && styles.statusChoiceActive,
                  editDraft?.status === "Paused" && {
                    backgroundColor: theme.accentSoft,
                  },
                ]}
                onPress={() =>
                  setEditDraft((prev) =>
                    prev ? { ...prev, status: "Paused" } : prev,
                  )
                }
              >
                <Text
                  style={[
                    styles.statusChoiceText,
                    { color: theme.subtext },
                    editDraft?.status === "Paused" &&
                      styles.statusChoiceTextActive,
                    editDraft?.status === "Paused" && { color: theme.accent },
                  ]}
                >
                  Paused
                </Text>
              </Pressable>
            </View>

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalButton, { backgroundColor: theme.input }]}
                onPress={() => {
                  setIsEditOpen(false);
                  setEditDraft(null);
                  setEditKey(null);
                }}
              >
                <Text
                  style={[styles.modalButtonText, { color: theme.subtext }]}
                >
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.modalButton,
                  styles.modalPrimary,
                  { backgroundColor: theme.accent },
                ]}
                onPress={() => {
                  if (!editDraft) return;
                  setSubscriptions((prev) =>
                    prev.map((item) =>
                      item.name === editKey ? editDraft : item,
                    ),
                  );
                  setIsEditOpen(false);
                  setEditDraft(null);
                  setEditKey(null);
                }}
              >
                <Text
                  style={[styles.modalPrimaryText, { color: theme.buttonText }]}
                >
                  Save
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F6FB",
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingText: {
    color: "#64748B",
    fontWeight: "600",
  },
  appShell: {
    flex: 1,
  },
  authShell: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 12,
  },
  topTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0F172A",
  },
  topSubtitle: {
    color: "#64748B",
    marginTop: 4,
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileChip: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  profileChipText: {
    color: "#4F46E5",
    fontWeight: "700",
  },
  content: {
    padding: 24,
    paddingBottom: 140,
    gap: 24,
  },
  modalFieldRow: {
    flexDirection: "row",
    gap: 12,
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
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.4)",
  },
  modalCard2: {
    width: "88%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
    gap: 12,
  },
  modalTitle2: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  modalInput2: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#0F172A",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  modalButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#E2E8F0",
  },
  modalButtonText: {
    fontWeight: "600",
    color: "#1F2937",
  },
  modalPrimary: {
    backgroundColor: "#4F46E5",
  },
  modalPrimaryText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  dropdownIcon: {
    color: "#000000",
    fontSize: 12,
  },
});
