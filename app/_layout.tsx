import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "react-native-reanimated";
import "../global.css";

import { useColorScheme } from "@/components/useColorScheme";
import { migrateDb } from "@/db/schema";
import { initTemplates } from "@/utils/templates";
import { SQLiteProvider } from "expo-sqlite";

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary
} from "expo-router";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  useEffect(() => {
    initTemplates();
  }, []);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();

  return (
    // <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
    <SQLiteProvider databaseName="app.db" onInit={migrateDb}>
      <Stack>
        <Stack.Screen
          name="subtask"
          options={{ presentation: "card", headerShown: false }}
        />
        <Stack.Screen
          name="tasks/new"
          options={{ presentation: "card", headerShown: false }}
        />
        <Stack.Screen
          name="tasks/[id]/edit"
          options={{ presentation: "card", headerShown: false }}
        />
        <Stack.Screen
          name="index"
          options={{ presentation: "card", headerShown: false }}
        />
        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", headerShown: false }}
        />
      </Stack>
    </SQLiteProvider>
    // </ThemeProvider>
  );
}
