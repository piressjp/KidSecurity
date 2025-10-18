import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import AppRoutes from "./AppRoutes";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <AppRoutes />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
