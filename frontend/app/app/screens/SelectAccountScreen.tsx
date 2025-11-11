import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";

export default function SelectAccountScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: "#C7E3E0",
        alignItems: "center",
        justifyContent: "flex-start",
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
      <View
        style={{
          alignItems: "center",
          width: "100%",
          paddingHorizontal: 30,
          marginTop: 60,
        }}
      >
        {/* Logo */}
        <Image
          source={require("../../assets/logo-kidsecurity.png")}
          style={{
            width: 200,
            height: 200,
            marginBottom: 20,
            shadowColor: "#000",
            shadowOpacity: 0.2,
            shadowRadius: 4,
            shadowOffset: { width: 0, height: 2 },
          }}
          resizeMode="contain"
        />

        {/* Título */}
        <Text
          style={{
            fontSize: 18,
            color: "#000",
            marginBottom: 5,
            textAlign: "center",
          }}
        >
          Bem-Vindo ao
        </Text>
        <Text
          style={{
            fontSize: 28,
            fontWeight: "bold",
            color: "#000",
            marginBottom: 15,
            textAlign: "center",
            textShadowColor: "rgba(0,0,0,0.3)",
            textShadowOffset: { width: 2, height: 2 },
            textShadowRadius: 3,
          }}
        >
          Kid Security
        </Text>

        {/* Subtítulo */}
        <Text
          style={{
            fontSize: 14,
            color: "#000",
            marginBottom: 20,
            fontWeight: "500",
            textAlign: "center",
          }}
        >
          Selecione o tipo de conta:
        </Text>

        {/* Botões */}
  <TouchableOpacity
          style={{
            backgroundColor: "#fff",
            width: "80%",
            paddingVertical: 12,
            borderRadius: 20,
            alignItems: "center",
            marginVertical: 10,
            shadowColor: "#000",
            shadowOpacity: 0.25,
            shadowRadius: 4,
            shadowOffset: { width: 2, height: 3 },
            elevation: 3,
          }}
          onPress={() => {
            console.log("Navegando para Login - responsavel");
            navigation.navigate('Login', { accountType: 'responsavel' });
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: "#000",
              fontWeight: "500",
            }}
          >
            Conta Responsável
          </Text>
        </TouchableOpacity>

  <TouchableOpacity
          style={{
            backgroundColor: "#fff",
            width: "80%",
            paddingVertical: 12,
            borderRadius: 20,
            alignItems: "center",
            marginVertical: 10,
            shadowColor: "#000",
            shadowOpacity: 0.25,
            shadowRadius: 4,
            shadowOffset: { width: 2, height: 3 },
            elevation: 3,
          }}
          onPress={() => {
            console.log("Navegando para Login - filho");
            navigation.navigate('Login', { accountType: 'filho' });
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: "#000",
              fontWeight: "500",
            }}
          >
            Conta Filho(a)
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
