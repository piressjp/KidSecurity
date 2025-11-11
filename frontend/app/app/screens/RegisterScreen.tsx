import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Image, Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { API_ENDPOINTS } from "../../config/api";

export default function RegisterScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute();
  const accountType = (route.params as any)?.accountType ?? 'responsavel';

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirma, setConfirma] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!nome || !email || !senha) {
      Alert.alert("Atenção", "Preencha todos os campos obrigatórios.");
      return;
    }
    if (senha !== confirma) {
      Alert.alert("Atenção", "As senhas não coincidem.");
      return;
    }

    setLoading(true);
    try {
      console.log('[REGISTER] endpoint:', API_ENDPOINTS.REGISTER);
      
      const res = await fetch(API_ENDPOINTS.REGISTER, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Nome: nome, Email: email, Senha: senha, AccountType: accountType }),
      });

      if (res.status === 201 || res.ok) {
        const data = await res.json();
        console.log("registered", data);
        Alert.alert("Sucesso", "Cadastro realizado com sucesso. Faça login para continuar.", [
          { text: 'OK', onPress: () => navigation.navigate('Login', { accountType }) }
        ]);
      } else {
        const err = await res.json().catch(() => ({}));
        console.error(err);
        Alert.alert("Erro", err?.message || "Falha ao cadastrar usuário.");
      }
    } catch (e) {
      console.error(e);
      Alert.alert(
        "Erro",
        `Não foi possível conectar ao servidor.\nVerifique a baseUrl: ${API_ENDPOINTS.REGISTER}`
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#C7E3E0" }}>
      <View
        style={{
          position: "absolute",
          top: 0,
          width: "100%",
          height: "35%",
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

      <ScrollView contentContainerStyle={{ padding: 30, paddingTop: 70 }}>
        <View style={{ alignItems: "center" }}>
          <Image
            source={require("../../assets/logo-kidsecurity.png")}
            style={{ width: 110, height: 110, marginBottom: 10 }}
            resizeMode="contain"
          />
          <Text style={{ fontSize: 32, fontWeight: "700", color: "#000" }}>Cadastro</Text>
          <Text style={{ marginTop: 8, textAlign: "center", color: "#000" }}>
            Vamos realizar o seu cadastro, precisamos
            de algumas informações:
          </Text>
        </View>

        <View style={{ marginTop: 24 }}>
          <TextInput
            placeholder="Digite seu nome completo"
            placeholderTextColor="#666"
            value={nome}
            onChangeText={setNome}
            style={{
              backgroundColor: "#fff",
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 20,
              marginBottom: 12,
              fontSize: 14,
              color: "#000",
            }}
          />

          <TextInput
            placeholder="Digite seu email"
            placeholderTextColor="#666"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={{
              backgroundColor: "#fff",
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 20,
              marginBottom: 12,
              fontSize: 14,
              color: "#000",
            }}
          />

          <TextInput
            placeholder="Digite sua senha"
            placeholderTextColor="#666"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
            autoCorrect={false}
            autoCapitalize="none"
            autoComplete="off"
            textContentType="oneTimeCode"
            onFocus={() => setSenha("")}
            style={{
              backgroundColor: "#fff",
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 20,
              marginBottom: 12,
              fontSize: 14,
              color: "#000",
            }}
          />

          <TextInput
            placeholder="Confirme sua senha"
            placeholderTextColor="#666"
            secureTextEntry
            value={confirma}
            onChangeText={setConfirma}
            autoCorrect={false}
            autoCapitalize="none"
            autoComplete="off"
            textContentType="oneTimeCode"
            onFocus={() => setConfirma("")}
            style={{
              backgroundColor: "#fff",
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 20,
              marginBottom: 18,
              fontSize: 14,
              color: "#000",
            }}
          />

          <TouchableOpacity
            onPress={handleRegister}
            disabled={loading}
            style={{
              backgroundColor: "#3ED0D0",
              paddingVertical: 14,
              borderRadius: 20,
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
              {loading ? "Cadastrando..." : "Cadastrar"}
            </Text>
          </TouchableOpacity>

          <View style={{ alignItems: "center", marginTop: 6 }}>
            <Text style={{ color: "#000" }}>
              ou
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login', { accountType })}>
              <Text style={{ color: "#007B7F", marginTop: 8 }}>Já possui uma conta? Faça login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
