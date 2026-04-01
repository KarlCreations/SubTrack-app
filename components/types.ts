export type TabKey = "dashboard" | "subscriptions" | "insights" | "settings";

export type Subscription = {
  name: string;
  category: string;
  price: number;
  nextBilling: string;
  status: "Active" | "Paused";
};

export type Theme = {
  background: string;
  card: string;
  text: string;
  subtext: string;
  border: string;
  accent: string;
  accentSoft: string;
  muted: string;
  input: string;
  button: string;
  buttonText: string;
  warning: string;
  danger: string;
};
