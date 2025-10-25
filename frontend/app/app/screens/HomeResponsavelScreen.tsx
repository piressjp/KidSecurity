import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { HomeContent } from "../../components/Home/HomeContent";
import { ResponsavelScreenType, FilhoScreenType } from "../types/screens";

// Using the shared HomeContent component (frontend/app/components/Home/HomeContent)
// which exposes a fixed set of menu buttons. We pass only setActiveScreen to it.

export default function HomeResponsavelScreen() {
  const [activeScreen, setActiveScreen] = useState<ResponsavelScreenType>("home");

  // accept union to satisfy HomeContent signature
  const handleScreenChange = (screen: ResponsavelScreenType | FilhoScreenType) => {
    // Type guard: only set if it matches ResponsavelScreenType
    setActiveScreen(screen as ResponsavelScreenType);
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case "atividades":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Atividades dos Filhos</Text>;
      case "relatorio":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Relatório de Atividades</Text>;
      case "lembretes":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Lembretes para os Filhos</Text>;
      default:
        return <HomeContent setActiveScreen={handleScreenChange} />;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f5f5f5" }}>
      {/* Header */}
      <View style={{ backgroundColor: "#003366", flexDirection: "row", justifyContent: "space-between", padding: 15, alignItems: "center" }}>
        <TouchableOpacity onPress={() => handleScreenChange("home")}
        >
          <Ionicons name="home" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={{ color: "#fff", fontSize: 18 }}>KidSecurity - Responsável</Text>
        <Ionicons name="log-out" size={28} color="#fff" />
      </View>

      {/* Conteúdo da Tela */}
      <View style={{ flex: 1 }}>{renderScreen()}</View>
    </View>
  );
}