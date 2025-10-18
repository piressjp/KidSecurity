import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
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

        {/* Link de recuperação */}
        <TouchableOpacity>
          <Text
            style={{
              fontSize: 13,
              color: "#007B7F",
              alignSelf: "flex-end",
              marginBottom: 20,
            }}
          >
            Esqueceu sua senha?
          </Text>
        </TouchableOpacity>

        {/* Botão de acesso */}
        <TouchableOpacity
          style={{
            backgroundColor: "#007B7F",
            width: "100%",
            paddingVertical: 14,
            borderRadius: 20,
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
            Acessar
          </Text>
        </TouchableOpacity>

        {/* Login com Google/Apple */}
        <TouchableOpacity
          style={{
            backgroundColor: "#fff",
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
          <Text style={{ fontSize: 15, color: "#000" }}>Entrar com Google</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            backgroundColor: "#fff",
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
          <Text style={{ fontSize: 15, color: "#000" }}>Entrar com Apple</Text>
        </TouchableOpacity>

        {/* Link de cadastro */}
        <TouchableOpacity>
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
