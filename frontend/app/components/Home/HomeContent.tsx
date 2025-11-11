import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type ScreenType = "home" | "atividades" | "relatorio" | "lembretes";

export const HomeContent = ({ setActiveScreen }: { setActiveScreen: (screen: ScreenType) => void }) => {

  return (
    <View style={{ flex: 1, paddingBottom: 100 }}> {/* Adicionado padding bottom para o footer */}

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

        <View style={{ alignItems: "center" }}>
          <View style={{
            width: 65,
            height: 65,
            borderRadius: 32.5,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#0084ffff",
            marginBottom: 8,
            elevation: 3,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
          }}>
            <Ionicons name="bar-chart-outline" size={32} color="#fff" />
          </View>
          <Text style={{ fontSize: 12 }}>Relatório</Text>
        </View>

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

      {/* Meus Aplicativos */}
      <Text style={{ marginTop: 20, marginLeft: 15, fontWeight: "bold", fontSize: 18 }}>Meus Aplicativos</Text>
      <View style={{ 
        backgroundColor: "#0b2d4d",
        padding: 20,
        margin: 15,
        borderRadius: 15,
      }}>
        <View style={{ 
          flexDirection: "row", 
          flexWrap: "wrap", 
          justifyContent: "space-between",
          alignItems: "center",
          gap: 15
        }}>
          {["logo-whatsapp", "logo-instagram", "logo-google", "logo-youtube", "logo-tiktok"].map((icon, i) => (
            <View key={i} style={{
              width: 50,
              height: 50,
              borderRadius: 12,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: icon === "logo-whatsapp" ? "#25D366" :
                            icon === "logo-instagram" ? "#E4405F" :
                            icon === "logo-google" ? "#4285F4" :
                            icon === "logo-youtube" ? "#FF0000" :
                            icon === "logo-tiktok" ? "#000000" : "#4CAF50"
            }}>
              <Ionicons name={icon as any} size={30} color="#fff" />
            </View>
          ))}
        </View>
      </View>

      {/* Chat removido daqui; o chat real é renderizado nas telas principais (filho/responsável) */}
    </View>
  );
};
