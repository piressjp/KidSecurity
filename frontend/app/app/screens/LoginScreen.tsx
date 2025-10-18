import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Login">;

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const navigation = useNavigation<NavigationProp>();

  const handleLogin = async () => {
    try {
      const response = await fetch("http://localhost:5165/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });

      if (response.ok) {
        navigation.navigate("Home");
      } else {
        Alert.alert("Erro", "Credenciais inválidas");
      }
    } catch (error) {
      Alert.alert("Erro", "Não foi possível conectar ao servidor");
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <Text style={{ fontSize: 24, marginBottom: 20 }}>Login</Text>
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={{ borderBottomWidth: 1, marginBottom: 20 }} />
      <TextInput placeholder="Senha" value={senha} onChangeText={setSenha} secureTextEntry style={{ borderBottomWidth: 1, marginBottom: 20 }} />
      <TouchableOpacity onPress={handleLogin} style={{ backgroundColor: "#003366", padding: 15, borderRadius: 5 }}>
        <Text style={{ color: "#fff", textAlign: "center" }}>Entrar</Text>
      </TouchableOpacity>
    </View>
  );
}
