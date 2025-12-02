import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import SelectAccountScreen from "./screens/SelectAccountScreen";
import LoginScreen from "./screens/LoginScreen";
import HomeResponsavelScreen from "./screens/HomeResponsavelScreen";
import HomeFilhoScreen from "./screens/HomeFilhoScreen";
import AccessAccountScreen from "./screens/AccessAccountScreen";
import ChildLinkCodeScreen from "./screens/ChildLinkCodeScreen";
import LinkAccountScreen from "./screens/LinkAccountScreen";
import { RootStackParamList } from "./types";
import LoginResponsavel from "./screens/LoginResponsavel";
import LoginFilho from "./screens/LoginFilho";
import RegisterScreen from "./screens/RegisterScreen";
import RegisterChildScreen from "./screens/RegisterChildScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppRoutes() {
  return (
    <Stack.Navigator initialRouteName="SelectAccount" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SelectAccount" component={SelectAccountScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="AccessAccount" component={AccessAccountScreen} />
      <Stack.Screen name="LinkAccount" component={LinkAccountScreen} />
      <Stack.Screen name="ChildLinkCodeScreen" component={ChildLinkCodeScreen} />
      <Stack.Screen name="HomeResponsavel" component={HomeResponsavelScreen} />
      <Stack.Screen name="HomeFilho" component={HomeFilhoScreen} />
      <Stack.Screen name="LoginResponsavel" component={LoginResponsavel} />
      <Stack.Screen name="LoginFilho" component={LoginFilho} />
      <Stack.Screen name="RegisterScreen" component={RegisterScreen} />
      <Stack.Screen name="RegisterChildScreen" component={RegisterChildScreen} />
    </Stack.Navigator>
  );
}
