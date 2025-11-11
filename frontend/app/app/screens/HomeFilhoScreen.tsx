import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform, Modal, Animated, PanResponder, useWindowDimensions, FlatList, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { HomeContent } from "../../components/Home/HomeContent";
import { FilhoScreenType } from "../types/screens";
import { DeviceMonitoringService } from "../services/DeviceMonitoringService";
import ProfileCardFilho from "../../components/Home/ui/ProfileCardFilho";
import { API_ENDPOINTS } from "../../config/api";
import { initRealtime } from "../config/realtime";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";

// Using the shared HomeContent component (frontend/app/components/Home/HomeContent)
// which exposes a fixed set of menu buttons. We pass only setActiveScreen to it.

export default function HomeFilhoScreen() {
  const [activeScreen, setActiveScreen] = useState<FilhoScreenType>("home");
  const [messageText, setMessageText] = useState<string>("");
  type ChatMessage = { id: number; conteudo: string; dataEnvio: string; remetenteId: number; destinatarioId: number; lida: boolean };
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatPartnerId, setChatPartnerId] = useState<number | null>(null); // responsável do filho
  const [loadingChat, setLoadingChat] = useState(false);
  const [isFAQModalVisible, setIsFAQModalVisible] = useState(false);
  const [expandedFAQIndex, setExpandedFAQIndex] = useState<number | null>(null);
  const [isSOSConfirmVisible, setIsSOSConfirmVisible] = useState(false);
  const [activities, setActivities] = useState<{ id: number; titulo: string; concluida: boolean }[]>([]);
  const [reminders, setReminders] = useState<{ id: number; titulo: string; descricao?: string | null; dataLembrete?: string | null }[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [userName, setUserName] = useState<string>("Usuário");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userIdade, setUserIdade] = useState<number | null>(null);
  const [userGenero, setUserGenero] = useState<string>("");
  const [isPersonalDataModalVisible, setIsPersonalDataModalVisible] = useState(false);
  const [isSecurityModalVisible, setIsSecurityModalVisible] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const drawerAnimation = useRef(new Animated.Value(-300)).current;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { width, height } = useWindowDimensions();
  const realtimeRef = useRef<any>(null);
  const chatScrollRef = useRef<ScrollView | null>(null);
  const sortAsc = (a: ChatMessage, b: ChatMessage) => a.id - b.id;

  // Inicia o monitoramento do dispositivo (tempo de uso/bateria) ao entrar na tela do filho
  useEffect(() => {
    DeviceMonitoringService.startMonitoring();
    return () => DeviceMonitoringService.stopMonitoring();
  }, []);

  // Carregar dados do usuário
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
        if (!authRaw) return;
        const auth = JSON.parse(authRaw) as { userId: number; token?: string; nome?: string; email?: string };
        
        setUserName(auth.nome || auth.email || "Usuário");
        setUserEmail(auth.email || "");

        // Buscar dados completos do usuário da API
        const response = await fetch(API_ENDPOINTS.USER_BY_ID(auth.userId), {
          headers: {
            'Authorization': `Bearer ${auth.token}`,
          },
        });

        if (response.ok) {
          const userData = await response.json();
          setUserName(userData.nome || userData.email || "Usuário");
          setUserEmail(userData.email || "");
          setUserIdade(userData.idade || null);
          // genero não está no modelo atual
          setUserGenero("");
          // Definir responsável (chat partner) e carregar histórico
          if (userData?.responsavelId) {
            setChatPartnerId(userData.responsavelId);
            await loadChatHistory(userData.responsavelId);
          }
        }
      } catch (error) {
        console.error('Erro ao carregar dados do usuário:', error);
      }
    };
    loadUserData();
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

        // Receber mensagens de chat em tempo real
        connection.on('mensagemRecebida', (msg: ChatMessage) => {
          if (!mounted) return;
          // Garante que só adiciona mensagens onde o usuário atual participa (remetente ou destinatário)
          const involvesMe = msg.remetenteId === auth.userId || msg.destinatarioId === auth.userId;
          if (!involvesMe) return;
          // Se ainda não temos o responsável definido, e a mensagem veio dele, definimos automaticamente
          if (!chatPartnerId) {
            const partnerCandidate = msg.remetenteId === auth.userId ? msg.destinatarioId : msg.remetenteId;
            setChatPartnerId(partnerCandidate);
          }
          // Se já temos parceiro, só adiciona mensagens da conversa específica
          if (chatPartnerId) {
            const belongsToCurrentConversation = (
              (msg.remetenteId === auth.userId && msg.destinatarioId === chatPartnerId) ||
              (msg.remetenteId === chatPartnerId && msg.destinatarioId === auth.userId)
            );
            if (!belongsToCurrentConversation) return;
          }
          setMessages(prev => {
            if (prev.some(m => m.id === msg.id)) return prev;
            const next = [...prev, msg].sort(sortAsc);
            // scroll depois que estado atualizar (microtask)
            queueMicrotask(() => chatScrollRef.current?.scrollToEnd({ animated: true }));
            return next;
          });
        });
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

  // Chat: carregar histórico com responsável
  const loadChatHistory = async (responsavelId: number) => {
    setLoadingChat(true);
    try {
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      if (!authRaw) return;
      const auth = JSON.parse(authRaw) as { userId: number; token?: string };
      const url = API_ENDPOINTS.CHAT_CONVERSA(auth.userId, responsavelId, 100);
      const resp = await fetch(url, { headers: { 'Authorization': `Bearer ${auth.token}` } });
      if (resp.ok) {
        const data = await resp.json();
        const list: ChatMessage[] = Array.isArray(data) ? data : [];
        setMessages(list.sort(sortAsc));
        // scroll para fim após carregar histórico
        setTimeout(() => chatScrollRef.current?.scrollToEnd({ animated: false }), 50);
      }
    } catch (e) {
      console.warn('Falha ao carregar histórico de chat (filho)', e);
    } finally {
      setLoadingChat(false);
    }
  };

  // Chat: enviar mensagem para o responsável
  const sendChatMessage = async () => {
    const text = messageText.trim();
    if (!text) return;
    try {
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      if (!authRaw) return;
      const auth = JSON.parse(authRaw) as { userId: number; token?: string };
      // Deriva parceiro caso ainda não tenha sido definido (a partir do histórico existente)
      const derivedPartnerId = chatPartnerId ?? (() => {
        const anyMsg = messages.find(m => m.remetenteId === auth.userId || m.destinatarioId === auth.userId);
        if (!anyMsg) return null;
        return anyMsg.remetenteId === auth.userId ? anyMsg.destinatarioId : anyMsg.remetenteId;
      })();
      if (!derivedPartnerId) {
        Alert.alert('Atenção', 'Nenhum responsável vinculado. Faça a vinculação para enviar mensagens.');
        return;
      }
      const resp = await fetch(API_ENDPOINTS.CHAT_ENVIAR, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.token}`
        },
        body: JSON.stringify({
          remetenteId: auth.userId,
          destinatarioId: derivedPartnerId,
          conteudo: text
        })
      });
      if (!resp.ok) throw new Error('Falha ao enviar');
      const saved = await resp.json();
      setMessages(prev => {
        if (prev.some(m => m.id === saved.id)) return prev;
        const next = [...prev, saved].sort(sortAsc);
        queueMicrotask(() => chatScrollRef.current?.scrollToEnd({ animated: true }));
        return next;
      });
      setMessageText('');
      if (!chatPartnerId) setChatPartnerId(derivedPartnerId);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível enviar a mensagem');
      console.error(e);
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
          onPress: () => navigation.replace("SelectAccount")
        }
      ]
    );
  };

  const toggleDrawer = () => {
    const toValue = isDrawerOpen ? -300 : 0;
    setIsDrawerOpen(!isDrawerOpen);
    
    Animated.timing(drawerAnimation, {
      toValue,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const handleUpdateEmail = async () => {
    if (!newEmail.trim()) {
      Alert.alert("Erro", "Por favor, insira um novo email.");
      return;
    }

    try {
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      if (!authRaw) return;
      const auth = JSON.parse(authRaw);

      const response = await fetch(`${API_ENDPOINTS.USERS}/${auth.userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${auth.token}`,
        },
        body: JSON.stringify({ email: newEmail }),
      });

      if (response.ok) {
        Alert.alert("Sucesso", "Email atualizado com sucesso!");
        setUserEmail(newEmail);
        setNewEmail("");
        auth.email = newEmail;
        await AsyncStorage.setItem('@kidsecurity:auth', JSON.stringify(auth));
      } else {
        let errorMessage = "Não foi possível atualizar o email.";
        try {
          const contentType = response.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const data = await response.json();
            if (data?.message) errorMessage = data.message;
            else if (typeof data === 'string' && data) errorMessage = data;
          } else {
            const text = await response.text();
            if (text) errorMessage = text;
          }
        } catch {
          // ignore parse errors
        }
        console.error('Update email error (child)', response.status, errorMessage);
        Alert.alert("Erro", errorMessage);
      }
    } catch (error) {
      Alert.alert("Erro", "Ocorreu um erro ao atualizar o email.");
      console.error(error);
    }
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Erro", "Por favor, preencha todos os campos.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Erro", "A nova senha e a confirmação não coincidem.");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Erro", "A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }

    try {
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      if (!authRaw) return;
      const auth = JSON.parse(authRaw);

      const response = await fetch(`${API_ENDPOINTS.USERS}/${auth.userId}/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${auth.token}`,
        },
        body: JSON.stringify({ 
          currentPassword, 
          newPassword 
        }),
      });

      if (response.ok) {
        Alert.alert("Sucesso", "Senha alterada com sucesso!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        let errorMessage = "Não foi possível alterar a senha.";
        try {
          const contentType = response.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const data = await response.json();
            if (data?.message) errorMessage = data.message;
            else if (typeof data === 'string' && data) errorMessage = data;
          } else {
            const text = await response.text();
            if (text) errorMessage = text;
          }
        } catch {
          // ignore parse errors and use default message
        }
        console.error('Change password error (child)', response.status, errorMessage);
        Alert.alert("Erro", errorMessage);
      }
    } catch (error) {
      Alert.alert("Erro", "Ocorreu um erro ao alterar a senha.");
      console.error(error);
    }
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
          <View style={{ flex: 1, backgroundColor: "#003366", marginTop: 0 }}>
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
        return (
          <View style={{ padding: 16 }}>
            <Text style={{ fontSize: 20, fontWeight: "bold" }}>Tarefas Pendentes</Text>
          </View>
        );
      case "conquistas":
        return (
          <View style={{ padding: 16 }}>
            <Text style={{ fontSize: 20, fontWeight: "bold" }}>Minhas Conquistas</Text>
          </View>
        );
    default:
      return (
        <View>
          <ProfileCardFilho />
          <HomeContent setActiveScreen={handleScreenChange} />
          {/* Chat - conversa com o responsável */}
          <View>
            <Text style={{ marginTop: 20, marginLeft: 15, fontWeight: 'bold', fontSize: 18 }}>Bate-Papo</Text>
            <View style={{
              backgroundColor: '#0b2d4d',
              padding: 15,
              margin: 15,
              borderRadius: 15,
            }}>
              <ScrollView
                ref={chatScrollRef}
                style={{ maxHeight: 180 }}
                contentContainerStyle={{ paddingHorizontal: 6 }}
                onContentSizeChange={() => chatScrollRef.current?.scrollToEnd({ animated: true })}
              >
                {loadingChat && <Text style={{ color: '#fff' }}>Carregando...</Text>}
                {messages.map(item => {
                  // filho vê mensagens do responsável como 'other'
                  const authUserIdRef = null; // not needed for alignment; infer by ids relative to chatPartnerId
                  const isMine = chatPartnerId ? item.remetenteId !== chatPartnerId : false;
                  return (
                    <View key={item.id} style={{ width: '100%', alignItems: isMine ? 'flex-end' : 'flex-start', marginVertical: 6 }}>
                      <View style={{
                        backgroundColor: isMine ? '#2ecc71' : '#e9e9e9',
                        paddingHorizontal: 12,
                        paddingVertical: 10,
                        borderRadius: 14,
                        maxWidth: '85%'
                      }}>
                        <Text style={{ color: isMine ? '#003366' : '#000' }}>{item.conteudo}</Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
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
                <TouchableOpacity onPress={sendChatMessage} style={{ marginLeft: 8, backgroundColor: '#2ecc71', width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center' }}>
                  <Ionicons name='send' size={18} color='#fff' />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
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
            <TouchableOpacity onPress={toggleDrawer}>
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

      {/* Drawer Lateral */}
      {isDrawerOpen && (
        <TouchableOpacity 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 999
          }}
          activeOpacity={1}
          onPress={toggleDrawer}
        >
          <Animated.View 
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 300,
              backgroundColor: '#1e3a5f',
              transform: [{ translateX: drawerAnimation }],
              shadowColor: "#000",
              shadowOffset: { width: 2, height: 0 },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
              elevation: 5,
            }}
            onStartShouldSetResponder={() => true}
          >
            {/* Header do Drawer */}
            <View style={{
              backgroundColor: '#003366',
              padding: 20,
              paddingTop: 50,
              borderBottomWidth: 1,
              borderBottomColor: 'rgba(255,255,255,0.1)'
            }}>
              <Text style={{ 
                color: '#fff', 
                fontSize: 18, 
                fontWeight: 'bold',
                marginBottom: 5 
              }}>
                {userName}
              </Text>
              <View style={{
                backgroundColor: '#2ecc71',
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 12,
                alignSelf: 'flex-start',
                marginTop: 5
              }}>
                <Text style={{ 
                  color: '#003366', 
                  fontSize: 10, 
                  fontWeight: '600' 
                }}>
                  Conta Filho
                </Text>
              </View>
            </View>

            {/* Menu Items */}
            <ScrollView style={{ flex: 1 }}>
              <TouchableOpacity 
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 20,
                  borderBottomWidth: 1,
                  borderBottomColor: 'rgba(255,255,255,0.1)'
                }}
                onPress={() => {
                  toggleDrawer();
                  setIsPersonalDataModalVisible(true);
                }}
              >
                <Ionicons name="person-outline" size={24} color="#fff" />
                <Text style={{ 
                  color: '#fff', 
                  fontSize: 16, 
                  marginLeft: 15,
                  flex: 1
                }}>
                  Dados pessoais
                </Text>
                <Ionicons name="chevron-forward" size={20} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity 
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 20,
                  borderBottomWidth: 1,
                  borderBottomColor: 'rgba(255,255,255,0.1)'
                }}
                onPress={() => {
                  toggleDrawer();
                  setIsSecurityModalVisible(true);
                }}
              >
                <Ionicons name="lock-closed-outline" size={24} color="#fff" />
                <Text style={{ 
                  color: '#fff', 
                  fontSize: 16, 
                  marginLeft: 15,
                  flex: 1
                }}>
                  Privacidade e segurança
                </Text>
                <Ionicons name="chevron-forward" size={20} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity 
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 20,
                  borderBottomWidth: 1,
                  borderBottomColor: 'rgba(255,255,255,0.1)'
                }}
                onPress={() => {
                  toggleDrawer();
                  setIsFAQModalVisible(true);
                }}
              >
                <Ionicons name="help-circle-outline" size={24} color="#fff" />
                <Text style={{ 
                  color: '#fff', 
                  fontSize: 16, 
                  marginLeft: 15,
                  flex: 1
                }}>
                  Central de ajuda
                </Text>
                <Ionicons name="chevron-forward" size={20} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity 
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 20,
                  borderBottomWidth: 1,
                  borderBottomColor: 'rgba(255,255,255,0.1)'
                }}
                onPress={() => {
                  toggleDrawer();
                  handleLogout();
                }}
              >
                <Ionicons name="log-out-outline" size={24} color="#ff4444" />
                <Text style={{ 
                  color: '#ff4444', 
                  fontSize: 16, 
                  marginLeft: 15,
                  flex: 1
                }}>
                  Sair do Aplicativo
                </Text>
                <Ionicons name="chevron-forward" size={20} color="#ff4444" />
              </TouchableOpacity>
            </ScrollView>
          </Animated.View>
        </TouchableOpacity>
      )}

      {/* Modal Dados Pessoais */}
      <Modal
        visible={isPersonalDataModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsPersonalDataModalVisible(false)}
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
                Dados Pessoais
              </Text>
              <TouchableOpacity onPress={() => setIsPersonalDataModalVisible(false)}>
                <Ionicons name="close-circle" size={28} color="#003366" />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <View style={{ marginBottom: 20 }}>
                <Text style={{ fontSize: 14, color: '#666', marginBottom: 5 }}>Nome:</Text>
                <View style={{
                  backgroundColor: '#f5f5f5',
                  padding: 15,
                  borderRadius: 10
                }}>
                  <Text style={{ fontSize: 16, color: '#003366' }}>{userName}</Text>
                </View>
              </View>

              <View style={{ marginBottom: 20 }}>
                <Text style={{ fontSize: 14, color: '#666', marginBottom: 5 }}>Email:</Text>
                <View style={{
                  backgroundColor: '#f5f5f5',
                  padding: 15,
                  borderRadius: 10
                }}>
                  <Text style={{ fontSize: 16, color: '#003366' }}>{userEmail}</Text>
                </View>
              </View>

              <View style={{ marginBottom: 20 }}>
                <Text style={{ fontSize: 14, color: '#666', marginBottom: 5 }}>Idade:</Text>
                <View style={{
                  backgroundColor: '#f5f5f5',
                  padding: 15,
                  borderRadius: 10
                }}>
                  <Text style={{ fontSize: 16, color: '#003366' }}>{userIdade || 'Não informada'}</Text>
                </View>
              </View>

              <View style={{ marginBottom: 20 }}>
                <Text style={{ fontSize: 14, color: '#666', marginBottom: 5 }}>Gênero:</Text>
                <View style={{
                  backgroundColor: '#f5f5f5',
                  padding: 15,
                  borderRadius: 10
                }}>
                  <Text style={{ fontSize: 16, color: '#003366' }}>{userGenero || 'Não informado'}</Text>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal Privacidade e Segurança */}
      <Modal
        visible={isSecurityModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsSecurityModalVisible(false)}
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
                Privacidade e Segurança
              </Text>
              <TouchableOpacity onPress={() => setIsSecurityModalVisible(false)}>
                <Ionicons name="close-circle" size={28} color="#003366" />
              </TouchableOpacity>
            </View>

            <ScrollView>
              {/* Seção Alterar Email */}
              <View style={{ marginBottom: 30 }}>
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#003366', marginBottom: 15 }}>
                  Alterar Email
                </Text>
                
                <Text style={{ fontSize: 14, color: '#666', marginBottom: 5 }}>Email Atual:</Text>
                <View style={{
                  backgroundColor: '#f5f5f5',
                  padding: 15,
                  borderRadius: 10,
                  marginBottom: 15
                }}>
                  <Text style={{ fontSize: 16, color: '#003366' }}>{userEmail}</Text>
                </View>

                <Text style={{ fontSize: 14, color: '#666', marginBottom: 5 }}>Novo Email:</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    padding: 15,
                    borderRadius: 10,
                    fontSize: 16,
                    marginBottom: 15
                  }}
                  placeholder="Digite o novo email"
                  value={newEmail}
                  onChangeText={setNewEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <TouchableOpacity
                  style={{
                    backgroundColor: '#003366',
                    padding: 15,
                    borderRadius: 10,
                    alignItems: 'center'
                  }}
                  onPress={handleUpdateEmail}
                >
                  <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }}>
                    Atualizar Email
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Divisor */}
              <View style={{ height: 1, backgroundColor: '#e0e0e0', marginVertical: 20 }} />

              {/* Seção Alterar Senha */}
              <View>
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#003366', marginBottom: 15 }}>
                  Alterar Senha
                </Text>

                <Text style={{ fontSize: 14, color: '#666', marginBottom: 5 }}>Senha Atual:</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    padding: 15,
                    borderRadius: 10,
                    fontSize: 16,
                    marginBottom: 15
                  }}
                  placeholder="Digite a senha atual"
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry
                />

                <Text style={{ fontSize: 14, color: '#666', marginBottom: 5 }}>Nova Senha:</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    padding: 15,
                    borderRadius: 10,
                    fontSize: 16,
                    marginBottom: 15
                  }}
                  placeholder="Digite a nova senha"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                />

                <Text style={{ fontSize: 14, color: '#666', marginBottom: 5 }}>Confirmar Nova Senha:</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    padding: 15,
                    borderRadius: 10,
                    fontSize: 16,
                    marginBottom: 15
                  }}
                  placeholder="Confirme a nova senha"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                />

                <TouchableOpacity
                  style={{
                    backgroundColor: '#003366',
                    padding: 15,
                    borderRadius: 10,
                    alignItems: 'center'
                  }}
                  onPress={handleUpdatePassword}
                >
                  <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }}>
                    Alterar Senha
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}