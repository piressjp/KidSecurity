import React, { useState } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { HomeContent } from "../../components/Home/HomeContent"; // ajuste o caminho conforme necessário
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

type ScreenType = "home" | "atividades" | "relatorio" | "lembretes";

export default function HomeScreen() {
  const [activeScreen, setActiveScreen] = useState<ScreenType>("home");
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handleLogout = () => {
    Alert.alert(
      "Sair",
      "Deseja realmente sair?",
      [
        {
          text: "Cancelar",
          style: "cancel"
        },
        {
          text: "OK",
          onPress: () => navigation.reset({ index: 0, routes: [{ name: 'SelectAccount' }] })
        }
      ]
    );
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case "atividades":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Tela de Atividades</Text>;
      case "relatorio":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Tela de Relatório</Text>;
      case "lembretes":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Tela de Lembretes</Text>;
      default:
        return <HomeContent setActiveScreen={setActiveScreen} />;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f5f5f5" }}>
      {/* Header */}
      <View style={{ backgroundColor: "#003366", flexDirection: "row", justifyContent: "space-between", padding: 15, alignItems: "center" }}>
        <TouchableOpacity onPress={() => setActiveScreen("home")}>
          <Ionicons name="home" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={{ color: "#fff", fontSize: 18 }}>KidSecurity</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Conteúdo da Tela */}
      <View style={{ flex: 1 }}>{renderScreen()}</View>
    </View>
  );
}

