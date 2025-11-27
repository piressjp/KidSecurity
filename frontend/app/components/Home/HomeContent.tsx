import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type ScreenType = "home" | "atividades" | "lembretes"; // removido "relatorio" (feature postergada)

type HomeContentProps = {
  setActiveScreen: (screen: ScreenType) => void;
  bottomPadding?: number; // padding inferior opcional
};

export const HomeContent = ({ setActiveScreen, bottomPadding = 0 }: HomeContentProps) => {

  return (
  <View style={{ flex: 1, paddingBottom: bottomPadding }}>

      {/* Gerenciamento de Tarefas */}
      <Text style={{ marginTop: 20, marginLeft: 15, fontWeight: "bold", fontSize: 18 }}>Gerenciamento de Tarefas</Text>
      <View style={{ flexDirection: "row", justifyContent: "space-around", marginTop: 15 }}>
        <TouchableOpacity 
          style={{ alignItems: "center" }}
          onPress={() => setActiveScreen("atividades")}
        >
          <View style={{
            width: 65,
            height: 65,
            borderRadius: 32.5,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#13c45dff",
            marginBottom: 8,
            elevation: 3,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
          }}>
            <Ionicons name="clipboard-outline" size={32} color="#fff" />
          </View>
          <Text style={{ fontSize: 12 }}>Atividades</Text>
        </TouchableOpacity>

        {/* Relatório removido temporariamente */}

        <View style={{ alignItems: "center" }}>
          <TouchableOpacity 
            style={{ alignItems: "center" }}
            onPress={() => setActiveScreen("lembretes")}
          >
            <View style={{
              width: 65,
              height: 65,
              borderRadius: 32.5,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "#ff9307ff",
              marginBottom: 8,
              elevation: 3,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
            }}>
              <Ionicons name="calendar-outline" size={32} color="#fff" />
            </View>
            <Text style={{ fontSize: 12 }}>Lembretes</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Seção 'Meus Aplicativos' removida */}

      {/* Chat removido daqui; o chat real é renderizado nas telas principais (filho/responsável) */}
    </View>
  );
};
