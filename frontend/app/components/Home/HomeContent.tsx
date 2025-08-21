import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ProfileCard from "./ui/ProfileCard";

type ScreenType = "home" | "atividades" | "relatorio" | "lembretes";

export const HomeContent = ({ setActiveScreen }: { setActiveScreen: (screen: ScreenType) => void }) => {
  return (
    <View style={{ flex: 1 }}>
      {/* Perfil */}
      <ProfileCard />

      {/* Gerenciamento de Tarefas */}
      <Text style={{ marginTop: 20, marginLeft: 15, fontWeight: "bold", fontSize: 18 }}>Gerenciamento de Tarefas</Text>
      <View style={{ flexDirection: "row", justifyContent: "space-around", marginTop: 10 }}>
        <MenuButton title="Atividades" icon="clipboard" onPress={() => setActiveScreen("atividades")} />
        <MenuButton title="Relatório" icon="bar-chart" onPress={() => setActiveScreen("relatorio")} />
        <MenuButton title="Lembretes" icon="list" onPress={() => setActiveScreen("lembretes")} />
      </View>

      {/* Meus Aplicativos */}
      <Text style={{ marginTop: 20, marginLeft: 15, fontWeight: "bold", fontSize: 18 }}>Meus Aplicativos</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 10 }}>
        {["logo-whatsapp", "logo-instagram", "logo-google", "logo-youtube", "logo-tiktok"].map((icon, i) => (
          <View key={i} style={{
            width: 60,
            height: 60,
            borderRadius: 15,
            justifyContent: "center",
            alignItems: "center",
            margin: 8,
            backgroundColor: ["green", "purple", "blue", "red", "black", "orange"][i]
          }}>
            <Ionicons name={icon as any} size={30} color="#fff" />
          </View>
        ))}
      </View>

      {/* Bate-papo */}
      <Text style={{ marginTop: 20, marginLeft: 15, fontWeight: "bold", fontSize: 18 }}>Bate-Papo</Text>
      <View style={{
        backgroundColor: "#fff",
        padding: 15,
        margin: 15,
        borderRadius: 10,
        borderColor: "#ccc",
        borderWidth: 1,
      }}>
        <Text>Oi pai, está tudo bem!</Text>
      </View>
    </View>
  );
};

const MenuButton = ({ title, icon, onPress }: { title: string; icon: string; onPress: () => void }) => (
  <View style={{ alignItems: "center" }}>
    <Ionicons name={icon as any} size={24} color="#004080" />
    <Text onPress={onPress} style={{ color: "#004080", marginTop: 5, fontSize: 12 }}>{title}</Text>
  </View>
);
