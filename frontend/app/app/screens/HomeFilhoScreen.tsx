import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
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
          <View style={{ backgroundColor: "#003366", flexDirection: "row", justifyContent: "space-between", padding: 15, alignItems: "center", position: "relative" }}>
            {/* left button */}
            <TouchableOpacity onPress={() => handleScreenChange("home")}
            >
              <Ionicons name="list-circle-outline" size={38} color="#fff" />
            </TouchableOpacity>
    
            {/* centered title - absolute so it stays visually centered regardless of left/right content */}
            <View style={{ position: "absolute", left: 0, right: 0, alignItems: "center" }}>
              <View style={{ backgroundColor: "#2ecc71", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 }}>
                <Text style={{ color: "#003366", fontSize: 10, fontWeight: "600" }}>CONTA FILHO(A)</Text>
              </View>
            </View>
    
            {/* right icons (kept as-is) */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="log-out-outline" size={35} color="#fff" />
            </View>
          </View>

      {/* Conteúdo da Tela */}
      <View style={{ flex: 1 }}>
        <ScrollView 
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 100 }} // Espaço para o footer
        >
          {renderScreen()}
        </ScrollView>
      </View>

      {/* Footer Navigation */}
      <View style={{
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
        backgroundColor: '#003366',
        borderRadius: 25,
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 12,
        paddingHorizontal: 20,
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      }}>
        <TouchableOpacity style={{ alignItems: 'center' }}>
          <Ionicons name="help-circle-outline" size={24} color="#fff" />
          <Text style={{ color: '#fff', fontSize: 12, marginTop: 2 }}>Ajuda</Text>
        </TouchableOpacity>

        <TouchableOpacity style={{ alignItems: 'center' }}>
          <Ionicons name="information-circle-outline" size={24} color="#fff" />
          <Text style={{ color: '#fff', fontSize: 12, marginTop: 2 }}>Info</Text>
        </TouchableOpacity>

        <TouchableOpacity style={{ alignItems: 'center' }}>
          <Ionicons name="settings-outline" size={24} color="#fff" />
          <Text style={{ color: '#fff', fontSize: 12, marginTop: 2 }}>Config</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}