import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { HomeContent } from "../../components/Home/HomeContent";
import { FilhoScreenType } from "../types/screens";

// Using the shared HomeContent component (frontend/app/components/Home/HomeContent)
// which exposes a fixed set of menu buttons. We pass only setActiveScreen to it.

export default function HomeFilhoScreen() {
  const [activeScreen, setActiveScreen] = useState<FilhoScreenType>("home");

    // accept any because shared HomeContent may call values outside FilhoScreenType
    const handleScreenChange = (screen: any) => {
      setActiveScreen(screen as FilhoScreenType);
    };

  const renderScreen = () => {
    switch (activeScreen) {
      case "atividades":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Minhas Atividades</Text>;
      case "tarefas":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Tarefas Pendentes</Text>;
      case "conquistas":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Minhas Conquistas</Text>;
    default:
      return <HomeContent setActiveScreen={handleScreenChange} />;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f5f5f5" }}>
      {/* Header */}
      <View style={{ backgroundColor: "#003366", flexDirection: "row", justifyContent: "space-between", padding: 15, alignItems: "center" }}>
        <TouchableOpacity onPress={() => handleScreenChange("home")}>
          <Ionicons name="home" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={{ color: "#fff", fontSize: 18 }}>KidSecurity - Área do Filho</Text>
        <Ionicons name="log-out" size={28} color="#fff" />
      </View>

      {/* Conteúdo da Tela */}
      <View style={{ flex: 1 }}>{renderScreen()}</View>
    </View>
  );
}