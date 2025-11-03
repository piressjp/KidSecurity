import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import SelectAccountScreen from "./screens/SelectAccountScreen";
import LoginScreen from "./screens/LoginScreen";
import HomeResponsavelScreen from "./screens/HomeResponsavelScreen";
import HomeFilhoScreen from "./screens/HomeFilhoScreen";
import AccessAccountScreen from "./screens/AccessAccountScreen";
import { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppRoutes() {
  return (
    <Stack.Navigator initialRouteName="SelectAccount" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SelectAccount" component={SelectAccountScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="AccessAccount" component={AccessAccountScreen} />
      <Stack.Screen name="HomeResponsavel" component={HomeResponsavelScreen} />
      <Stack.Screen name="HomeFilho" component={HomeFilhoScreen} />
    </Stack.Navigator>
  );
}
