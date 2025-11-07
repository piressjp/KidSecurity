import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform, Modal, Animated, PanResponder, useWindowDimensions, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { HomeContent } from "../../components/Home/HomeContent";
import { FilhoScreenType } from "../types/screens";
import { DeviceMonitoringService } from "../services/DeviceMonitoringService";
import ProfileCardFilho from "../../components/Home/ui/ProfileCardFilho";
import { API_ENDPOINTS } from "../../config/api";
import { initRealtime } from "../config/realtime";

// Using the shared HomeContent component (frontend/app/components/Home/HomeContent)
// which exposes a fixed set of menu buttons. We pass only setActiveScreen to it.

export default function HomeFilhoScreen() {
  const [activeScreen, setActiveScreen] = useState<FilhoScreenType>("home");
  const [isFAQModalVisible, setIsFAQModalVisible] = useState(false);
  const [expandedFAQIndex, setExpandedFAQIndex] = useState<number | null>(null);
  const [isSOSConfirmVisible, setIsSOSConfirmVisible] = useState(false);
  const [activities, setActivities] = useState<{ id: number; titulo: string; concluida: boolean }[]>([]);
  const [reminders, setReminders] = useState<{ id: number; titulo: string; descricao?: string | null; dataLembrete?: string | null }[]>([]);
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const realtimeRef = useRef<any>(null);

  // Inicia o monitoramento do dispositivo (tempo de uso/bateria) ao entrar na tela do filho
  useEffect(() => {
    DeviceMonitoringService.startMonitoring();
    return () => DeviceMonitoringService.stopMonitoring();
  }, []);

  // Carregar atividades quando entrar na tela de atividades
  useEffect(() => {
    if (activeScreen === "atividades") {
      loadActivities();
    }
    if (activeScreen === "lembretes") {
      loadReminders();
    }
  }, [activeScreen]);

  // Conectar SignalR para receber atualizações ao vivo
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
        if (!authRaw) return;
        const auth = JSON.parse(authRaw) as { userId: number; token?: string };

        const connection = await initRealtime(auth.userId, auth.token, {
          onAtividadeAtualizada: () => {
            if (mounted) loadActivities();
          },
          onAtividadeDeletada: () => {
            if (mounted) loadActivities();
          },
          onLembreteAtualizado: () => {
            if (mounted) loadReminders();
          },
          onLembreteDeletado: () => {
            if (mounted) loadReminders();
          },
        });
        realtimeRef.current = connection;
      } catch (e) {
        console.warn('Falha ao conectar em tempo real (filho)', e);
      }
    })();

    return () => {
      mounted = false;
      if (realtimeRef.current) {
        realtimeRef.current.stop().catch(() => {});
        realtimeRef.current = null;
      }
    };
  }, []);

  const loadActivities = async () => {
    try {
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      if (!authRaw) return;

      const auth = JSON.parse(authRaw) as { userId: number; token?: string };

      const response = await fetch(API_ENDPOINTS.ATIVIDADES_BY_FILHO(auth.userId), {
        headers: {
          'Authorization': `Bearer ${auth.token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setActivities(data);
      }
    } catch (error) {
      console.error('Erro ao carregar atividades:', error);
    }
  };

  const loadReminders = async () => {
    try {
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      if (!authRaw) return;

      const auth = JSON.parse(authRaw) as { userId: number; token?: string };

      const response = await fetch(API_ENDPOINTS.LEMBRETES_BY_FILHO(auth.userId), {
        headers: {
          'Authorization': `Bearer ${auth.token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setReminders(data);
      }
    } catch (error) {
      console.error('Erro ao carregar lembretes:', error);
    }
  };

  const toggleAtividade = async (atividadeId: number, concluidaAtual: boolean) => {
    try {
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      if (!authRaw) return;

      const auth = JSON.parse(authRaw) as { token?: string };

      const response = await fetch(API_ENDPOINTS.MARCAR_ATIVIDADE_CONCLUIDA(atividadeId), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.token}`,
        },
        body: JSON.stringify(!concluidaAtual),
      });

      if (response.ok) {
        // Atualizar lista local
        setActivities(prev => prev.map(a => 
          a.id === atividadeId ? { ...a, concluida: !concluidaAtual } : a
        ));
      }
    } catch (error) {
      console.error('Erro ao atualizar atividade:', error);
      Alert.alert('Erro', 'Não foi possível atualizar a atividade.');
    }
  };

  // SOS draggable button setup
  const initialX = Math.max(20, width - 100);
  const initialY = Math.max(120, height - 280);
  const pan = useRef(new Animated.ValueXY({ x: initialX, y: initialY })).current;
  const wasDraggingRef = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2,
      onPanResponderGrant: () => {
        wasDraggingRef.current = false;
        pan.setOffset({ x: (pan as any).x.__getValue(), y: (pan as any).y.__getValue() });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_, gesture) => {
        pan.flattenOffset();
        const moved = Math.abs(gesture.dx) + Math.abs(gesture.dy) > 6;
        if (!moved) {
          // Treat as tap -> open custom confirmation modal (does not close on Confirm)
          setIsSOSConfirmVisible(true);
        }
      },
    })
  ).current;

    // accept any because shared HomeContent may call values outside FilhoScreenType
    const handleScreenChange = (screen: any) => {
      setActiveScreen(screen as FilhoScreenType);
    };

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
          onPress: () => router.replace("/screens/SelectAccountScreen")
        }
      ]
    );
  };

  const handleInfo = () => {
    Alert.alert(
      "Sobre o Aplicativo",
      "O KidSecurity é um aplicativo desenvolvido por três universitários como parte de um projeto de TCC, com o objetivo de promover a proteção e o monitoramento de crianças e adolescentes. A plataforma permite acompanhar em tempo real a localização dos usuários, enviar alertas de segurança e facilitar a comunicação entre responsáveis e protegidos, unindo tecnologia e cuidado em uma solução prática e acessível.",
      [{ text: "OK" }]
    );
  };

  const handleHelp = () => {
    setIsFAQModalVisible(true);
  };

  const toggleFAQ = (index: number) => {
    setExpandedFAQIndex(expandedFAQIndex === index ? null : index);
  };

  const faqData = [
    {
      question: "Como funciona o monitoramento de localização?",
      answer: "O aplicativo utiliza GPS para rastrear a localização em tempo real. Os responsáveis podem visualizar no mapa onde a criança está e receber notificações quando ela sai de áreas definidas."
    },
    {
      question: "É possível definir áreas seguras?",
      answer: "Sim! Você pode criar cercas virtuais (geofencing) em locais como escola, casa ou casa de familiares. O sistema notifica quando a criança entra ou sai dessas áreas."
    },
    {
      question: "Como funciona o chat entre responsável e filho?",
      answer: "O chat é integrado ao aplicativo e permite comunicação direta e segura. As mensagens são salvas e podem ser acessadas a qualquer momento por ambos os usuários."
    },
    {
      question: "Posso monitorar mais de uma criança?",
      answer: "Sim! Um responsável pode vincular múltiplas crianças à sua conta e alternar entre elas facilmente no aplicativo."
    },
    {
      question: "O aplicativo consome muita bateria?",
      answer: "O KidSecurity foi otimizado para consumir o mínimo de bateria possível. O rastreamento inteligente ajusta a frequência de atualização conforme a necessidade."
    },
    {
      question: "Os dados são seguros?",
      answer: "Sim! Todos os dados são criptografados e armazenados em servidores seguros. Somente os responsáveis vinculados têm acesso às informações da criança."
    },
    {
      question: "Como cadastrar um filho?",
      answer: "Acesse a tela de cadastro, preencha os dados da criança e crie uma conta para ela. Depois, instale o aplicativo no dispositivo da criança e faça login com essas credenciais."
    },
    {
      question: "Posso bloquear aplicativos no celular da criança?",
      answer: "Sim! Na seção 'Acesso aos Aplicativos', você pode visualizar e controlar quais apps a criança pode usar e definir horários de uso."
    },
    {
      question: "Como funcionam os lembretes?",
      answer: "Você pode criar lembretes para a criança com horário e descrição. Ela receberá uma notificação no horário definido."
    },
    {
      question: "O que fazer se perder o acesso à conta?",
      answer: "Na tela de login, use a opção 'Esqueci minha senha' e siga as instruções para recuperar o acesso usando o e-mail cadastrado."
    }
  ];

  const renderScreen = () => {
    switch (activeScreen) {
      case "atividades":
        return (
          <View style={{ flex: 1, backgroundColor: "#003366" }}>
            {/* Back Button */}
            <TouchableOpacity 
              onPress={() => handleScreenChange("home")}
              style={{ 
                position: 'absolute',
                top: 20,
                left: 15,
                zIndex: 1
              }}
            >
              <Ionicons name="arrow-back-circle-outline" size={35} color="#fff" />
            </TouchableOpacity>

            {/* Title Section */}
            <View style={{ 
              marginTop: 80,
              marginBottom: 40,
              paddingHorizontal: 20
            }}>
              <Text style={{ 
                color: "#fff", 
                fontSize: 40, 
                fontWeight: "600",
              }}>
                Minhas Atividades
              </Text>
            </View>

            {/* Content - Lista ou Empty State */}
            <View style={{ 
              flex: 1,
              paddingHorizontal: 20
            }}>
              {activities.length > 0 ? (
                <FlatList
                  data={activities}
                  keyExtractor={(item) => item.id.toString()}
                  renderItem={({ item }) => (
                    <TouchableOpacity 
                      onPress={() => toggleAtividade(item.id, item.concluida)}
                      style={{
                        backgroundColor: "#0b2d4d",
                        padding: 15,
                        borderRadius: 10,
                        marginBottom: 10,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 12
                      }}
                    >
                      <View style={{
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        borderWidth: 2,
                        borderColor: item.concluida ? "#2ecc71" : "#fff",
                        backgroundColor: item.concluida ? "#2ecc71" : "transparent",
                        justifyContent: "center",
                        alignItems: "center"
                      }}>
                        {item.concluida && (
                          <Ionicons name="checkmark" size={16} color="#fff" />
                        )}
                      </View>
                      <Text style={{ 
                        color: "#fff", 
                        fontSize: 16,
                        flex: 1,
                        textDecorationLine: item.concluida ? "line-through" : "none",
                        opacity: item.concluida ? 0.6 : 1
                      }}>
                        {item.titulo}
                      </Text>
                    </TouchableOpacity>
                  )}
                  nestedScrollEnabled={true}
                />
              ) : (
                <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                  <Text style={{ 
                    fontSize: 18,
                    color: "#fff",
                    marginBottom: 20
                  }}>
                    Nenhuma atividade
                  </Text>
                </View>
              )}
            </View>
          </View>
        );
      case "lembretes":
        return (
          <View style={{ flex: 1, backgroundColor: "#003366" }}>
            {/* Back Button */}
            <TouchableOpacity 
              onPress={() => handleScreenChange("home")}
              style={{ 
                position: 'absolute',
                top: 20,
                left: 15,
                zIndex: 1
              }}
            >
              <Ionicons name="arrow-back-circle-outline" size={35} color="#fff" />
            </TouchableOpacity>

            {/* Title Section */}
            <View style={{ 
              marginTop: 80,
              marginBottom: 40,
              paddingHorizontal: 20
            }}>
              <Text style={{ 
                color: "#fff", 
                fontSize: 40, 
                fontWeight: "600",
              }}>
                Lembretes
              </Text>
            </View>

            {/* Content - Lista ou Empty State */}
            <View style={{ 
              flex: 1,
              paddingHorizontal: 20
            }}>
              {reminders.length > 0 ? (
                <FlatList
                  data={reminders}
                  keyExtractor={(item) => item.id.toString()}
                  renderItem={({ item }) => {
                    const dataLembrete = item.dataLembrete ? new Date(item.dataLembrete) : null;
                    const diaFormatado = dataLembrete 
                      ? dataLembrete.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
                      : null;
                    const horaFormatada = dataLembrete 
                      ? dataLembrete.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
                      : null;

                    return (
                      <View style={{
                        backgroundColor: "#0b2d4d",
                        padding: 15,
                        borderRadius: 10,
                        marginBottom: 10
                      }}>
                        <Text style={{ 
                          color: "#fff", 
                          fontSize: 18,
                          fontWeight: "600",
                          marginBottom: 8
                        }}>
                          {item.titulo}
                        </Text>
                        {item.descricao && (
                          <Text style={{ 
                            color: "#ddd", 
                            fontSize: 14,
                            marginBottom: 8
                          }}>
                            {item.descricao}
                          </Text>
                        )}
                        {(diaFormatado || horaFormatada) && (
                          <View style={{
                            flexDirection: "row",
                            flexWrap: "wrap",
                            marginTop: 8
                          }}>
                            {diaFormatado && (
                              <View style={{
                                flexDirection: "row",
                                alignItems: "center",
                                backgroundColor: "#1e3a5f",
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                                borderRadius: 8,
                                marginRight: 10,
                                marginBottom: 5
                              }}>
                                <Ionicons name="calendar-outline" size={16} color="#2ecc71" />
                                <Text style={{ color: "#fff", fontSize: 12, marginLeft: 5 }}>
                                  {diaFormatado}
                                </Text>
                              </View>
                            )}
                            {horaFormatada && (
                              <View style={{
                                flexDirection: "row",
                                alignItems: "center",
                                backgroundColor: "#1e3a5f",
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                                borderRadius: 8,
                                marginBottom: 5
                              }}>
                                <Ionicons name="time-outline" size={16} color="#2ecc71" />
                                <Text style={{ color: "#fff", fontSize: 12, marginLeft: 5 }}>
                                  {horaFormatada}
                                </Text>
                              </View>
                            )}
                          </View>
                        )}
                      </View>
                    );
                  }}
                  nestedScrollEnabled={true}
                />
              ) : (
                <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                  <Text style={{ 
                    fontSize: 18,
                    color: "#9CA3AF",
                    marginBottom: 20
                  }}>
                    Nenhum Lembrete Registrado
                  </Text>
                </View>
              )}
            </View>
          </View>
        );
      case "tarefas":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Tarefas Pendentes</Text>;
      case "conquistas":
        return <Text style={{ fontSize: 20, fontWeight: "bold" }}>Minhas Conquistas</Text>;
    default:
      return (
        <>
          <ProfileCardFilho />
          <HomeContent setActiveScreen={handleScreenChange} />
        </>
      );
    }
  };

  // Se estiver na tela de atividades ou lembretes, retorna apenas o conteúdo dela
  if (activeScreen === "atividades" || activeScreen === "lembretes") {
    return renderScreen();
  }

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
              <TouchableOpacity onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={35} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

      {/* Conteúdo da Tela com KeyboardAvoidingView */}
      <KeyboardAvoidingView 
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView 
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 100 }} // Espaço para o footer
        >
          {renderScreen()}
        </ScrollView>
      </KeyboardAvoidingView>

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
        <TouchableOpacity style={{ alignItems: 'center' }} onPress={handleHelp}>
          <Ionicons name="help-circle-outline" size={24} color="#fff" />
          <Text style={{ color: '#fff', fontSize: 12, marginTop: 2 }}>Ajuda</Text>
        </TouchableOpacity>

        <TouchableOpacity style={{ alignItems: 'center' }} onPress={handleInfo}>
          <Ionicons name="information-circle-outline" size={24} color="#fff" />
          <Text style={{ color: '#fff', fontSize: 12, marginTop: 2 }}>Info</Text>
        </TouchableOpacity>

        <TouchableOpacity style={{ alignItems: 'center' }}>
          <Ionicons name="settings-outline" size={24} color="#fff" />
          <Text style={{ color: '#fff', fontSize: 12, marginTop: 2 }}>Config</Text>
        </TouchableOpacity>
      </View>

      {/* FAQ Modal */}
      <Modal
        visible={isFAQModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsFAQModalVisible(false)}
      >
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <View style={{
            backgroundColor: '#fff',
            borderRadius: 20,
            width: '90%',
            maxHeight: '80%',
            padding: 20
          }}>
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 20
            }}>
              <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#003366' }}>
                Perguntas Frequentes
              </Text>
              <TouchableOpacity onPress={() => setIsFAQModalVisible(false)}>
                <Ionicons name="close-circle" size={28} color="#003366" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 500 }}>
              {faqData.map((item, index) => (
                <View key={index} style={{
                  marginBottom: 10,
                  borderWidth: 1,
                  borderColor: '#e0e0e0',
                  borderRadius: 10,
                  overflow: 'hidden'
                }}>
                  <TouchableOpacity
                    onPress={() => toggleFAQ(index)}
                    style={{
                      backgroundColor: expandedFAQIndex === index ? '#003366' : '#f5f5f5',
                      padding: 15,
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <Text style={{
                      fontSize: 14,
                      fontWeight: '600',
                      color: expandedFAQIndex === index ? '#fff' : '#003366',
                      flex: 1
                    }}>
                      {item.question}
                    </Text>
                    <Ionicons
                      name={expandedFAQIndex === index ? "chevron-up" : "chevron-down"}
                      size={20}
                      color={expandedFAQIndex === index ? '#fff' : '#003366'}
                    />
                  </TouchableOpacity>
                  
                  {expandedFAQIndex === index && (
                    <View style={{
                      backgroundColor: '#fff',
                      padding: 15,
                      borderTopWidth: 1,
                      borderTopColor: '#e0e0e0'
                    }}>
                      <Text style={{
                        fontSize: 13,
                        color: '#4b5563',
                        lineHeight: 20
                      }}>
                        {item.answer}
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* SOS Confirmation Modal */}
      <Modal
        visible={isSOSConfirmVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setIsSOSConfirmVisible(false)}
      >
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <View style={{
            backgroundColor: '#fff',
            width: '85%',
            borderRadius: 16,
            padding: 20
          }}>
            <View style={{ alignItems: 'center', marginBottom: 12 }}>
              <Ionicons name="notifications" size={36} color="#ef4444" />
            </View>
            <Text style={{ fontSize: 18, fontWeight: '700', color: '#111827', textAlign: 'center', marginBottom: 8 }}>
              Enviar SOS
            </Text>
            <Text style={{ fontSize: 14, color: '#4b5563', textAlign: 'center', marginBottom: 16 }}>
              Deseja enviar o alerta de SOS?
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
              <TouchableOpacity
                style={{ flex: 1, backgroundColor: '#e5e7eb', paddingVertical: 12, borderRadius: 10, alignItems: 'center' }}
                onPress={() => setIsSOSConfirmVisible(false)}
              >
                <Text style={{ color: '#111827', fontWeight: '600' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, backgroundColor: '#ef4444', paddingVertical: 12, borderRadius: 10, alignItems: 'center' }}
                onPress={() => { /* clicável mas não fecha */ }}
                activeOpacity={0.8}
              >
                <Text style={{ color: '#fff', fontWeight: '700' }}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Floating SOS Button (Draggable) */}
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          {
            position: 'absolute',
            zIndex: 100,
            elevation: 8,
          },
          { transform: pan.getTranslateTransform() },
        ]}
      >
        <View
          style={{
            width: 70,
            height: 70,
            borderRadius: 35,
            backgroundColor: '#ef4444',
            justifyContent: 'center',
            alignItems: 'center',
            shadowColor: '#000',
            shadowOpacity: 0.25,
            shadowRadius: 6,
            shadowOffset: { width: 0, height: 2 },
          }}
        >
          <Ionicons name="notifications" size={34} color="#fff" />
        </View>
      </Animated.View>
    </View>
  );
}