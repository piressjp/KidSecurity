import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ProfileCard from "./ui/ProfileCard";

type ScreenType = "home" | "atividades" | "relatorio" | "lembretes";

export const HomeContent = ({ setActiveScreen }: { setActiveScreen: (screen: ScreenType) => void }) => {
  type Message = { id: string; text: string; from: "me" | "other" };
  const [messageText, setMessageText] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", text: "Oi pai, está tudo bem!", from: "me" },
  ]);

  return (
    <View style={{ flex: 1, paddingBottom: 100 }}> {/* Adicionado padding bottom para o footer */}
      {/* Perfil */}
      <ProfileCard />

      {/* Gerenciamento de Tarefas */}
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

      {/* Bate-papo */}
      <Text style={{ marginTop: 20, marginLeft: 15, fontWeight: "bold", fontSize: 18 }}>Bate-Papo</Text>
      <View style={{
        backgroundColor: "#0b2d4d",
        padding: 15,
        margin: 15,
        borderRadius: 15,
      }}>
        <View style={{ height: 140 }}>
          <FlatList
            data={messages}
            keyExtractor={(i) => i.id}
            renderItem={({ item }) => (
              <View style={{ width: '100%', alignItems: item.from === 'me' ? 'flex-end' : 'flex-start', marginVertical: 6 }}>
                <View style={{
                  backgroundColor: item.from === 'me' ? '#2ecc71' : '#e9e9e9',
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderRadius: 14,
                  maxWidth: '85%'
                }}>
                  <Text style={{ color: item.from === 'me' ? '#003366' : '#000' }}>{item.text}</Text>
                </View>
              </View>
            )}
            contentContainerStyle={{ paddingHorizontal: 6 }}
          />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
          <TextInput
            value={messageText}
            onChangeText={setMessageText}
            placeholder="Escreva uma mensagem..."
            placeholderTextColor="#666"
            style={{
              flex: 1,
              backgroundColor: '#e9e9e9',
              paddingVertical: 8,
              paddingHorizontal: 14,
              borderRadius: 20,
            }}
          />
          <TouchableOpacity onPress={() => {
            const text = messageText.trim();
            if (!text) return;
            setMessages(s => [...s, { id: String(Date.now()), text, from: 'me' }]);
            setMessageText('');
          }} style={{ marginLeft: 8, backgroundColor: '#2ecc71', width: 42, height: 42, borderRadius: 21, justifyContent:'center', alignItems:'center' }}>
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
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
