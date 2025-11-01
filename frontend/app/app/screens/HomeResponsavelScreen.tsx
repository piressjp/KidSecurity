import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, TextInput, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import MapView, { Marker } from "react-native-maps";
import ProfileCard from "../../components/Home/ui/ProfileCard";
import { ResponsavelScreenType, FilhoScreenType } from "../types/screens";

// Using the shared HomeContent component (frontend/app/components/Home/HomeContent)
// which exposes a fixed set of menu buttons. We pass only setActiveScreen to it.

export default function HomeResponsavelScreen() {
  const [activeScreen, setActiveScreen] = useState<ResponsavelScreenType>("home");
  const [messageText, setMessageText] = useState<string>("");
  type Message = { id: string; text: string; from: "me" | "other" };
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", text: "-Olá pai, está tudo bem!", from: "other" },
  ]);

  // accept union to satisfy HomeContent signature
  const handleScreenChange = (screen: ResponsavelScreenType | FilhoScreenType) => {
    // Type guard: only set if it matches ResponsavelScreenType
    setActiveScreen(screen as ResponsavelScreenType);
  };

  const renderLocationMap = () => (
    <View>
      <Text style={{ marginTop: 20, marginLeft: 15, fontWeight: "bold", fontSize: 18 }}>
        Localização em Tempo Real
      </Text>
      <View style={{ 
        margin: 15, 
        borderRadius: 15, 
        overflow: 'hidden', 
        height: 200,
        backgroundColor: '#fff',
        elevation: 3,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      }}>
        <MapView
          style={{ flex: 1 }}
          initialRegion={{
            latitude: -18.9127,
            longitude: -48.2755,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >
          <Marker
            coordinate={{
              latitude: -18.9127,
              longitude: -48.2755,
            }}
            title="Localização do Filho"
            description="Último local registrado"
          >
            <View style={{
              backgroundColor: '#003366',
              borderRadius: 20,
              padding: 5,
              borderWidth: 2,
              borderColor: '#fff',
            }}>
              <Ionicons name="person" size={20} color="#fff" />
            </View>
          </Marker>
        </MapView>
      </View>
    </View>
  );

  const renderTaskManagement = () => (
    <View>
      <Text style={{ marginTop: 20, marginLeft: 15, fontWeight: "bold", fontSize: 18 }}>Gerenciamento de Tarefas</Text>
      <View style={{ flexDirection: "row", justifyContent: "space-around", marginTop: 15 }}>
        <View style={{ alignItems: "center" }}>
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
        </View>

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
        </View>
      </View>
    </View>
  );

  const renderChat = () => {
    const sendMessage = () => {
      const text = messageText.trim();
      if (!text) return;
      const next: Message = { id: String(Date.now()), text, from: "me" };
      setMessages((s) => [...s, next]);
      setMessageText("");
    };

    const renderItem = ({ item }: { item: Message }) => (
      <View style={{ width: '100%', alignItems: item.from === 'me' ? 'flex-end' : 'flex-start', marginVertical: 6 }}>
        <View style={{
          backgroundColor: item.from === 'me' ? '#2ecc71' : '#e9e9e9',
          paddingHorizontal: 12,
          paddingVertical: 10,
          borderRadius: 14,
          maxWidth: '85%',
        }}>
          <Text style={{ color: item.from === 'me' ? '#003366' : '#000' }}>{item.text}</Text>
        </View>
      </View>
    );

    return (
      <View>
        <Text style={{ marginTop: 20, marginLeft: 15, fontWeight: 'bold', fontSize: 18 }}>Bate-Papo</Text>
        <View style={{
          backgroundColor: '#0b2d4d',
          padding: 15,
          margin: 15,
          borderRadius: 15,
        }}>
          <View style={{ height: 140 }}>
            <FlatList
              data={messages}
              keyExtractor={(i) => i.id}
              renderItem={renderItem}
              contentContainerStyle={{ paddingHorizontal: 6 }}
            />
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
            <TextInput
              value={messageText}
              onChangeText={setMessageText}
              placeholder='Escreva uma mensagem...'
              placeholderTextColor='#666'
              style={{
                flex: 1,
                backgroundColor: '#e9e9e9',
                paddingVertical: 8,
                paddingHorizontal: 14,
                borderRadius: 20,
              }}
            />
            <TouchableOpacity onPress={sendMessage} style={{ marginLeft: 8, backgroundColor: '#2ecc71', width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center' }}>
              <Ionicons name='send' size={18} color='#fff' />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderMyApps = () => (
    <View>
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
    </View>
  );

  const renderScreen = () => {
    if (activeScreen === "home") {
      return (
        <ScrollView 
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 100 }} // Espaço para o footer
        >
          <ProfileCard />
          {renderTaskManagement()}
          {renderMyApps()}
          {renderLocationMap()}
          {renderChat()}
        </ScrollView>
      );
    }

    switch (activeScreen) {
      case "atividades":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Atividades dos Filhos</Text>;
      case "relatorio":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Relatório de Atividades</Text>;
      case "lembretes":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Lembretes para os Filhos</Text>;
      default:
        return null;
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
            <Text style={{ color: "#003366", fontSize: 10, fontWeight: "600" }}>CONTA RESPONSÁVEL</Text>
          </View>
        </View>

        {/* right icons (kept as-is) */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Ionicons name="person-circle-outline" size={35} color="#fff" />
          <Ionicons name="log-out-outline" size={35} color="#fff" />
        </View>
      </View>

      {/* Conteúdo da Tela */}
      <View style={{ flex: 1 }}>{renderScreen()}</View>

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