import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
// Removed expo-router; using React Navigation
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_ENDPOINTS } from "../config/api";

export default function LoginScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute();
  const accountType = (route.params as any)?.accountType ?? 'responsavel';

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setLoading(true);
    try {
      const res = await fetch(API_ENDPOINTS.LOGIN, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Email: email, Senha: senha }),
      });

      if (res.ok) {
        const data = await res.json();
        await AsyncStorage.setItem("@kidsecurity:auth", JSON.stringify(data));
        console.log("login ok", data);
        if (accountType === "responsavel") {
          navigation.navigate('AccessAccount');
        } else {
          navigation.navigate('HomeFilho');
        }
      } else {
        Alert.alert("Erro", "Credenciais inválidas");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Erro", "Não foi possível conectar ao servidor. Ajuste a baseUrl se necessário.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: "#C7E3E0",
        alignItems: "center",
        justifyContent: "flex-start",
        paddingHorizontal: 30,
      }}
    >
      {/* Botão Voltar para SelectAccount */}
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Voltar"
  onPress={() => navigation.navigate('SelectAccount')}
        style={{
          position: 'absolute',
          top: 40,
          left: 20,
          width: 36,
          height: 36,
          borderRadius: 18,
          //backgroundColor: '#FFFFFF',
          borderWidth: 2,
          borderColor: '#0A3D4E',
          alignItems: 'center',
          justifyContent: 'center',
          elevation: 0,
          zIndex: 100,
        }}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="arrow-back" size={20} color="#0A3D4E" />
      </TouchableOpacity>
      {/* Fundo decorativo */}
      <View
        style={{
          position: "absolute",
          top: 0,
          width: "100%",
          height: "30%",
          backgroundColor: "#E0F2F1",
          borderBottomRightRadius: 300,
        }}
      />
      <View
        style={{
          position: "absolute",
          bottom: 0,
          width: "120%",
          height: "35%",
          backgroundColor: "#97C1C2",
          borderTopLeftRadius: 300,
          transform: [{ rotate: "5deg" }],
        }}
      />

      {/* Conteúdo */}
      <View style={{ marginTop: 60, alignItems: "center", width: "100%" }}>
        {/* Logo */}
        <Image
          source={require("../../assets/logo-kidsecurity.png")}
          style={{ width: 160, height: 160, marginBottom: 10 }}
          resizeMode="contain"
        />

        {/* Slogan */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "500",
            color: "#000",
            marginBottom: 30,
            textAlign: "center",
          }}
        >
          PAIS TRANQUILOS, FILHOS PROTEGIDOS
        </Text>

        {/* Campos de entrada */}
        <TextInput
          placeholder="Email"
          placeholderTextColor="#555"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          style={{
            width: "100%",
            backgroundColor: "#fff",
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 12,
            marginBottom: 15,
            fontSize: 14,
            color: "#000",
          }}
        />
        <TextInput
          placeholder="Senha"
          placeholderTextColor="#555"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
          autoCorrect={false}
          autoCapitalize="none"
          autoComplete="off"
          textContentType="oneTimeCode"
          onFocus={() => setSenha("")}
          style={{
            width: "100%",
            backgroundColor: "#fff",
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 12,
            marginBottom: 10,
            fontSize: 14,
            color: "#000",
          }}
        />

        {/* Link de recuperação removido temporariamente */}

        {/* Botão de acesso */}
        <TouchableOpacity
          style={{
            backgroundColor: loading ? "#7bbfc2" : "#007B7F",
            width: "100%",
            paddingVertical: 14,
            borderRadius: 20,
            alignItems: "center",
            marginBottom: 20,
            opacity: loading ? 0.7 : 1,
          }}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
              Acessar
            </Text>
          )}
        </TouchableOpacity>

        {/* Login com Google/Apple */}
        {/* <TouchableOpacity
          style={{
            backgroundColor: "#4b4a50ff",
            width: "100%",
            paddingVertical: 12,
            borderRadius: 20,
            alignItems: "center",
            marginBottom: 10,
            shadowColor: "#000",
            shadowOpacity: 0.1,
            shadowRadius: 3,
            shadowOffset: { width: 1, height: 2 }, 
            elevation: 2,
          }}
        >
          <Text style={{ fontSize: 15, color: "#ffffffff" }}>Entrar com Google</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            backgroundColor: "#423d3dff",
            width: "100%",
            paddingVertical: 12,
            borderRadius: 20,
            alignItems: "center",
            marginBottom: 30,
            shadowColor: "#000",
            shadowOpacity: 0.1,
            shadowRadius: 3,
            shadowOffset: { width: 1, height: 2 },
            elevation: 2,
          }}
        >
          <Text style={{ fontSize: 15, color: "#ffffffff" }}>Entrar com Apple</Text>
        </TouchableOpacity> */}

        {/* Link de cadastro */}
        <TouchableOpacity
          onPress={() => {
            if (accountType === 'filho') {
              navigation.navigate("RegisterChildScreen");
            } else {
              navigation.navigate("RegisterScreen", { accountType });
            }
          }}
        >
          <Text style={{ fontSize: 14, color: "#000" }}>
            Ainda não possui uma conta?{" "}
            <Text style={{ color: "#007B7F", fontWeight: "500" }}>
              Cadastre-se
            </Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
