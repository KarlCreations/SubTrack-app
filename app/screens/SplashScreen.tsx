import React from "react";
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Theme } from "../components/types";

type SplashScreenProps = {
  theme: Theme;
  translateY: Animated.Value;
  opacity: Animated.Value;
  onGetStarted: () => void;
};

export default function SplashScreen({
  theme,
  translateY,
  opacity,
  onGetStarted,
}: SplashScreenProps) {
  return (
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: theme.button,
          transform: [{ translateY }],
          opacity,
        },
      ]}
    >
      <Text style={styles.title}>Subs Track</Text>
      <Text style={[styles.subtitle, { color: theme.accentSoft }]}>
        Your subscriptions, beautifully organized.
      </Text>
      <Pressable
        style={[styles.button, { backgroundColor: theme.accent }]}
        onPress={onGetStarted}
      >
        <Text style={[styles.buttonText, { color: theme.buttonText }]}>
          Get Started
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function AuthBackground({
  theme,
  blurred,
  bgProgress,
}: {
  theme: Theme;
  blurred: boolean;
  bgProgress?: Animated.Value;
}) {
  const blurRadius = blurred ? 6 : 0;
  const bgColor = bgProgress
    ? bgProgress.interpolate({
        inputRange: [0, 1],
        outputRange: ["#0B0B0B", "#FFFFFF"],
      })
    : "#FFFFFF";
  return (
    <View style={styles.authBackdrop} pointerEvents="none">
      <Animated.View
        style={[styles.authBackdropFill, { backgroundColor: bgColor }]}
      />
      <View
        style={[
          styles.authLogoBubble,
          styles.authLogoDiscord,
          { backgroundColor: "#9b41eb" },
        ]}
      >
        <Image
          source={require("../../assets/images/discordLogo.png")}
          blurRadius={blurRadius}
          style={styles.authLogoImage}
        />
      </View>
      <View
        style={[
          styles.authLogoBubble,
          styles.authLogoNetflix,
          { backgroundColor: "#E50914" },
        ]}
      >
        <Image
          source={require("../../assets/images/netflixLogo.png")}
          blurRadius={blurRadius}
          style={styles.authLogoImage}
        />
      </View>
      <View
        style={[
          styles.authLogoBubble,
          styles.authLogoSpotify,
          { backgroundColor: "#1DB954" },
        ]}
      >
        <Image
          source={require("../../assets/images/spotifyLogo.png")}
          blurRadius={blurRadius}
          style={styles.authLogoImage}
        />
      </View>
      <View
        style={[
          styles.authLogoBubble,
          styles.authLogoCursorAi,
          { backgroundColor: "#aeaead" },
        ]}
      >
        <Image
          source={require("../../assets/images/cursoraiLogo.png")}
          blurRadius={blurRadius}
          style={styles.authLogoImage}
        />
      </View>
      <View
        style={[
          styles.authLogoBubble,
          styles.authLogoOpenAi,
          { backgroundColor: "#111827" },
        ]}
      >
        <Image
          source={require("../../assets/images/OpenAiLogo.png")}
          blurRadius={blurRadius}
          style={styles.authLogoImage}
        />
      </View>
      <View
        style={[
          styles.authLogoBubble,
          styles.authLogoCanva,
          { backgroundColor: "#00C4CC" },
        ]}
      >
        <Image
          source={require("../../assets/images/canvaLogo.png")}
          blurRadius={blurRadius}
          style={styles.authLogoImage}
        />
      </View>
      <View
        style={[
          styles.authLogoBubble,
          styles.authLogoCloud,
          { backgroundColor: "#f5ac1cd3" },
        ]}
      >
        <Image
          source={require("../../assets/images/cloudLogo.png")}
          blurRadius={blurRadius}
          style={styles.authLogoImage}
        />
      </View>
      <View
        style={[
          styles.authLogoBubble,
          styles.authLogoGoogleServices,
          { backgroundColor: "#ffffffd3" },
        ]}
      >
        <Image
          source={require("../../assets/images/googleServicesLogo.png")}
          blurRadius={blurRadius}
          style={styles.authLogoImage}
        />
      </View>
      <View style={[styles.splashGlow, { backgroundColor: theme.accent }]} />
      <View style={[styles.splashGlowTwo, { backgroundColor: theme.accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  authBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  authBackdropFill: {
    ...StyleSheet.absoluteFillObject,
  },
  authLogoBubble: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.35,
    shadowColor: "#000000",
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    borderWidth: 1,
  },
  authLogoImage: {
    width: 75,
    height: 75,
    borderRadius: 12,
    opacity: 0.8,
    resizeMode: "contain",
  },
  authLogoNetflix: {
    top: "15%",
    left: "12%",
    transform: [{ rotate: "-12deg" }],
  },
  authLogoCursorAi: {
    top: "1%",
    left: "50%",
    transform: [{ rotate: "10deg" }],
  },
  authLogoDiscord: {
    top: "-3.5%",
    left: "8%",
    transform: [{ rotate: "-12deg" }],
  },
  authLogoSpotify: {
    top: "20%",
    right: "10%",
    transform: [{ rotate: "10deg" }],
  },
  authLogoOpenAi: {
    bottom: "27%",
    left: "12%",
    transform: [{ rotate: "6deg" }],
  },
  authLogoGoogleServices: {
    bottom: "1%",
    right: "8%",
    transform: [{ rotate: "15deg" }],
  },
  authLogoCanva: {
    bottom: "22%",
    right: "10%",
    transform: [{ rotate: "-15deg" }],
  },
  authLogoCloud: {
    bottom: "6%",
    left: "13%",
    transform: [{ rotate: "-25deg" }],
  },
  splashGlow: {
    width: 220,
    height: 220,
    borderRadius: 110,
    opacity: 0.25,
  },
  splashGlowTwo: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    opacity: 0.12,
  },
  card: {
    width: "100%",
    borderRadius: 24,
    paddingVertical: 36,
    paddingHorizontal: 28,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    shadowColor: "#0F172A",
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 16 },
    elevation: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.6,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 16,
  },
  buttonText: {
    fontWeight: "700",
  },
});
