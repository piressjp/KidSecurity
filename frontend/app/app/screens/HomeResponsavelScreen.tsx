import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, TextInput, FlatList, Modal, Alert, KeyboardAvoidingView, Platform, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
// Avoid importing react-native-maps on web to prevent bundling errors
import ProfileCard from "../../components/Home/ui/ProfileCard";
import { ResponsavelScreenType, FilhoScreenType } from "../types/screens";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_ENDPOINTS } from "../config/api";
import { initRealtime } from "../config/realtime";
import ChatPanel from "../components/Chat/ChatPanel";
import HeaderBar from "../components/Layout/HeaderBar";
import FooterNav from "../components/Layout/FooterNav";
// Chat endpoints will be accessed through API_ENDPOINTS alias already imported as API_ENDPOINTS
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

// Using the shared HomeContent component (frontend/app/components/Home/HomeContent)
// which exposes a fixed set of menu buttons. We pass only setActiveScreen to it.

export default function HomeResponsavelScreen() {
  const [activeScreen, setActiveScreen] = useState<ResponsavelScreenType>("home");
  const insets = useSafeAreaInsets();
  const [messageText, setMessageText] = useState<string>("");
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newActivityTitle, setNewActivityTitle] = useState("");
  const [activities, setActivities] = useState<{ id: number; titulo: string; concluida: boolean }[]>([]);
  const [reminders, setReminders] = useState<{ id: number; titulo: string; descricao?: string | null; dataLembrete?: string | null }[]>([]);
  const [isReminderModalVisible, setIsReminderModalVisible] = useState(false);
  const [newReminderTitle, setNewReminderTitle] = useState("");
  const [reminderDescription, setReminderDescription] = useState("");
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedHour, setSelectedHour] = useState(0);
  const [selectedMinute, setSelectedMinute] = useState(0);
  const [isFAQModalVisible, setIsFAQModalVisible] = useState(false);
  const [expandedFAQIndex, setExpandedFAQIndex] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [userName, setUserName] = useState<string>("Usuário");
  const [userEmail, setUserEmail] = useState<string>("");
  const [selectedChild, setSelectedChild] = useState<any>(null);
  const [isPersonalDataModalVisible, setIsPersonalDataModalVisible] = useState(false);
  const [isChildDataModalVisible, setIsChildDataModalVisible] = useState(false);
  const [isSecurityModalVisible, setIsSecurityModalVisible] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const drawerAnimation = useRef(new Animated.Value(-300)).current;
  const navigation = useNavigation<any>();
  const realtimeRef = useRef<any>(null);
  const chatScrollRef = useRef<ScrollView | null>(null);
  const mapRef = useRef<any>(null);
  const sortAsc = (a: ChatMessage, b: ChatMessage) => a.id - b.id;
  const selectedChildIdRef = useRef<number | null>(null);
  
  type ChatMessage = { id: number; conteudo: string; dataEnvio: string; remetenteId: number; destinatarioId: number; lida: boolean };
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatPartnerId, setChatPartnerId] = useState<number | null>(null); // filho selecionado para chat
  const [loadingChat, setLoadingChat] = useState(false);
  const [childLocation, setChildLocation] = useState<{ latitude: number; longitude: number; ts?: string } | null>(null);
  const [mapRegion, setMapRegion] = useState<{ latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number } | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);

  // Safe Zones (Geofencing) - MVP client-side
  type SafeZone = { id: string; name: string; latitude: number; longitude: number; radius: number; active?: boolean };
  const [safeZones, setSafeZones] = useState<SafeZone[]>([]);
  const [isZoneModalVisible, setIsZoneModalVisible] = useState(false);
  const [newZone, setNewZone] = useState<{ name: string; latitude: number | null; longitude: number | null; radius: number }>({ name: '', latitude: null, longitude: null, radius: 300 });
  // Zonas expandidas (mostrar raio ao tocar no alfinete)
  const [expandedZoneIds, setExpandedZoneIds] = useState<Record<string, boolean>>({});
  const zoneStatusRef = useRef<Record<string, boolean>>({});
  const lastNotifyRef = useRef<Record<string, number>>({});

  // Carregar histórico do chat (escopo do componente para ser reutilizado em efeitos e UI)
  const loadChatHistory = async (filhoId: number) => {
    setLoadingChat(true);
    try {
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      if (!authRaw) return;
      const auth = JSON.parse(authRaw) as { userId: number; token?: string };
  const url = API_ENDPOINTS.CHAT_CONVERSA(auth.userId, filhoId, 100);
      const resp = await fetch(url, { headers: { 'Authorization': `Bearer ${auth.token}` } });
      if (resp.ok) {
        const data = await resp.json();
        const list: ChatMessage[] = Array.isArray(data) ? data : [];
        setMessages(list.sort(sortAsc));
        setTimeout(() => chatScrollRef.current?.scrollToEnd({ animated: false }), 50);
      }
    } catch (e) {
      console.warn('Falha ao carregar histórico de chat', e);
    } finally {
      setLoadingChat(false);
    }
  };

  // Enviar mensagem (escopo do componente para uso no onPress)
  const sendChatMessage = async () => {
    const text = messageText.trim();
    if (!text || !chatPartnerId) return;
    try {
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      if (!authRaw) return;
      const auth = JSON.parse(authRaw) as { userId: number; token?: string };
      const resp = await fetch(API_ENDPOINTS.CHAT_ENVIAR, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.token}`
        },
        body: JSON.stringify({
          remetenteId: auth.userId,
          destinatarioId: chatPartnerId,
          conteudo: text
        })
      });
      if (!resp.ok) throw new Error('Falha ao enviar');
      const saved = await resp.json(); // será ecoado também via SignalR, mas adicionamos otimisticamente se necessário
      setMessages(prev => {
        if (prev.some(m => m.id === saved.id)) return prev;
        const next = [...prev, saved].sort(sortAsc);
        queueMicrotask(() => chatScrollRef.current?.scrollToEnd({ animated: true }));
        return next;
      });
      setMessageText('');
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível enviar a mensagem');
      console.error(e);
    }
  };

  // Enviar mensagem de atalho (templates rápidos)
  const sendTemplateMessage = async (text: string) => {
    const content = text.trim();
    if (!content) return;
    if (!chatPartnerId) {
      Alert.alert('Atenção', 'Selecione um filho em "Acessar conta" para usar os atalhos.');
      return;
    }
    try {
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      if (!authRaw) return;
      const auth = JSON.parse(authRaw) as { userId: number; token?: string };
      const resp = await fetch(API_ENDPOINTS.CHAT_ENVIAR, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.token}`
        },
        body: JSON.stringify({
          remetenteId: auth.userId,
          destinatarioId: chatPartnerId,
          conteudo: content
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
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível enviar a mensagem de atalho.');
      console.error(e);
    }
  };

  // Push notifications: registra token e escuta alertas em tempo real
  useEffect(() => {
    let subscription: Notifications.Subscription | undefined;

    (async () => {
      const authRaw = await AsyncStorage.getItem("@kidsecurity:auth");
      if (!authRaw) return;
      const auth = JSON.parse(authRaw) as { userId: number; token?: string; accountType?: string; nome?: string; email?: string };
      if (auth.accountType !== "responsavel") return;

      // Carregar nome do usuário
      setUserName(auth.nome || auth.email || "Usuário");
      setUserEmail(auth.email || "");

      // Em Expo Go (appOwnership === 'expo') as push notifications não são suportadas.
      if (Constants.appOwnership === 'expo') {
        console.warn('Executando no Expo Go - pulando registro de push notifications. Faça um Development Build para testar.');
        return;
      }

      // Pede permissão e obtém token
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        console.warn('Permissão de notificações não concedida.');
        return;
      }

      // Config handler (mostrar alerta quando app estiver em foreground)
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
          // Novos campos exigidos no iOS (SDK 54)
          shouldShowBanner: true,
          shouldShowList: true,
        } as any),
      });

      // Obter token somente quando houver projectId (development build / standalone)
      const projectId = (Constants as any)?.expoConfig?.extra?.eas?.projectId;
      if (!projectId) {
        console.warn('Sem projectId no manifest - necessário Development Build. Pulando registro de push.');
        return;
      }
      const expoToken = (await Notifications.getExpoPushTokenAsync({ projectId })).data;

      // Envia token ao backend
      try {
        await fetch(API_ENDPOINTS.SAVE_PUSH_TOKEN(auth.userId), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          },
          body: JSON.stringify({ pushToken: expoToken }),
        });
      } catch (e) {
        console.warn('Falha ao salvar push token', e);
      }

      // Listener para tratar payloads
      subscription = Notifications.addNotificationReceivedListener(async (notification) => {
        const data = notification.request.content.data as any;
        const type = data?.type;
        if (type === 'battery_low') {
          Alert.alert('Atenção', notification.request.content.body || 'Bateria baixa');
        }
        if (type === 'sos') {
          const childId = data?.childId;
          Alert.alert(
            'SOS recebido',
            notification.request.content.body || 'Seu filho(a) enviou um alerta de SOS.',
            [
              { text: 'Fechar', style: 'cancel' },
              {
                text: 'Abrir conversa',
                onPress: async () => {
                  try {
                    if (!childId) return;
                    // opcional: buscar dados do filho e persistir seleção
                    try {
                      const res = await fetch(API_ENDPOINTS.USER_BY_ID(childId));
                      if (res.ok) {
                        const child = await res.json();
                        await AsyncStorage.setItem(
                          '@kidsecurity:selectedChild',
                          JSON.stringify({ id: child.id, nome: child.nome, email: child.email })
                        );
                      } else {
                        await AsyncStorage.setItem(
                          '@kidsecurity:selectedChild',
                          JSON.stringify({ id: childId })
                        );
                      }
                    } catch {
                      await AsyncStorage.setItem(
                        '@kidsecurity:selectedChild',
                        JSON.stringify({ id: childId })
                      );
                    }
                    setActiveScreen('home' as any);
                  } catch {}
                }
              }
            ]
          );
        }
      });
    })();

    return () => {
      if (subscription && typeof subscription.remove === 'function') {
        subscription.remove();
      }
    };
  }, []);

  // Carregar listas quando entrar nas telas
  useEffect(() => {
    if (activeScreen === "atividades") loadActivities();
    if (activeScreen === "lembretes") loadReminders();
  }, [activeScreen]);

  // Conectar ao hub de tempo real (SignalR) para atividades/lembretes + mensagens
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
        if (!authRaw) return;
        const auth = JSON.parse(authRaw) as { userId: number; token?: string };

        const connection = await initRealtime(auth.userId, auth.token, {
          onAtividadeAtualizada: () => { if (mounted) loadActivities(); },
          onAtividadeDeletada: () => { if (mounted) loadActivities(); },
          onLembreteAtualizado: () => { if (mounted) loadReminders(); },
          onLembreteDeletado: () => { if (mounted) loadReminders(); },
          onLocationUpdated: (p) => {
            // Atualiza apenas se é o filho selecionado
            if (!mounted) return;
            if (selectedChildIdRef.current && p.childId === selectedChildIdRef.current) {
              setChildLocation({ latitude: p.latitude, longitude: p.longitude, ts: p.ts });
              setMapRegion({
                latitude: p.latitude,
                longitude: p.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              });
              try {
                mapRef.current?.animateToRegion({
                  latitude: p.latitude,
                  longitude: p.longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }, 350);
              } catch {}
              // Checar cercas na atualização em tempo real
              try { checkGeofencesAndNotify(p.latitude, p.longitude); } catch {}
            }
          },
        });
        // Mensagens recebidas (filtrar pela conversa com o filho selecionado)
        connection.on('mensagemRecebida', (msg: ChatMessage) => {
          const involvesMe = msg.remetenteId === auth.userId || msg.destinatarioId === auth.userId;
          if (!involvesMe) return;
          if (selectedChild) {
            const belongsToSelectedChild = (
              (msg.remetenteId === auth.userId && msg.destinatarioId === selectedChild.id) ||
              (msg.remetenteId === selectedChild.id && msg.destinatarioId === auth.userId)
            );
            if (!belongsToSelectedChild) return;
          }
          setMessages(prev => {
            if (prev.some(m => m.id === msg.id)) return prev;
            const next = [...prev, msg].sort(sortAsc);
            queueMicrotask(() => chatScrollRef.current?.scrollToEnd({ animated: true }));
            return next;
          });
        });
        realtimeRef.current = connection;
      } catch (e) {
        console.warn('Falha ao conectar em tempo real', e);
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

  // Carregar dados do filho selecionado
  useEffect(() => {
    const loadSelectedChild = async () => {
      try {
        const selectedChildRaw = await AsyncStorage.getItem('@kidsecurity:selectedChild');
        if (selectedChildRaw) {
            const child = JSON.parse(selectedChildRaw);
            setSelectedChild(child);
            setChatPartnerId(child.id);
            // Troca de conversa: limpa lista e carrega histórico do filho selecionado
            setMessages([]);
            loadChatHistory(child.id).catch(()=>{});
            // Carregar localização atual do filho selecionado
            fetchChildLocation(child.id).catch(()=>{});
            // Carregar zonas seguras do filho
            loadSafeZones(child.id).catch(()=>{});
        }
      } catch (error) {
        console.error('Erro ao carregar filho selecionado:', error);
      }
    };

    loadSelectedChild();
  }, []);

  // Atualiza localização quando o filho selecionado mudar (ex.: vindo de outra tela)
  useEffect(() => {
    if (selectedChild?.id) {
      selectedChildIdRef.current = selectedChild.id;
      fetchChildLocation(selectedChild.id).catch(()=>{});
      loadSafeZones(selectedChild.id).catch(()=>{});
    }
  }, [selectedChild?.id]);

  // Polling simples da localização a cada 20s
  useEffect(() => {
    let timer: any;
    (async () => {
      const childRaw = await AsyncStorage.getItem('@kidsecurity:selectedChild');
      const current = childRaw ? JSON.parse(childRaw) : null;
      if (!current?.id) return;
      // primeira carga imediata já é feita por outros efeitos; aqui só agenda
      timer = setInterval(() => {
        fetchChildLocation(current.id).catch(()=>{});
      }, 20000);
    })();
    return () => timer && clearInterval(timer);
  }, []);

  // Busca a localização atual do backend
  const fetchChildLocation = async (childId: number) => {
    try {
      setLoadingLocation(true);
      const resp = await fetch(API_ENDPOINTS.CHILD_LOCATION(childId));
      if (!resp.ok) return; // silencioso
      const data = await resp.json();
      if (data && typeof data.latitude === 'number' && typeof data.longitude === 'number') {
        const lat = Number(data.latitude);
        const lon = Number(data.longitude);
        setChildLocation({ latitude: lat, longitude: lon, ts: data.locationUpdatedAt });
        setMapRegion({ latitude: lat, longitude: lon, latitudeDelta: 0.01, longitudeDelta: 0.01 });
        try {
          mapRef.current?.animateToRegion({
            latitude: lat,
            longitude: lon,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }, 500);
        } catch {}
      }
    } catch (e) {
      // silencioso para não poluir a UI
    } finally {
      setLoadingLocation(false);
    }
  };

  const loadActivities = async () => {
    try {
      const selectedChildRaw = await AsyncStorage.getItem('@kidsecurity:selectedChild');
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      
      if (!selectedChildRaw || !authRaw) return;

      const selectedChild = JSON.parse(selectedChildRaw);
      const auth = JSON.parse(authRaw);

      const response = await fetch(API_ENDPOINTS.ATIVIDADES_BY_FILHO(selectedChild.id), {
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
      const selectedChildRaw = await AsyncStorage.getItem('@kidsecurity:selectedChild');
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      if (!selectedChildRaw || !authRaw) return;

      const selectedChild = JSON.parse(selectedChildRaw);
      const auth = JSON.parse(authRaw);

      const response = await fetch(API_ENDPOINTS.LEMBRETES_BY_FILHO(selectedChild.id), {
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

  // accept union to satisfy HomeContent signature
  const handleScreenChange = (screen: ResponsavelScreenType | FilhoScreenType) => {
    // Type guard: only set if it matches ResponsavelScreenType
    setActiveScreen(screen as ResponsavelScreenType);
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
          onPress: () => navigation.reset({ index: 0, routes: [{ name: 'SelectAccount' }] })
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
        // Atualizar AsyncStorage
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
        console.error('Update email error', response.status, errorMessage);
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
        console.error('Change password error', response.status, errorMessage);
        Alert.alert("Erro", errorMessage);
      }
    } catch (error) {
      Alert.alert("Erro", "Ocorreu um erro ao alterar a senha.");
      console.error(error);
    }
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

  const handleAddActivity = async () => {
    // Validação do campo obrigatório
    if (!newActivityTitle.trim()) {
      Alert.alert("Atenção", "O campo de título é obrigatório.");
      return;
    }
    
    try {
      // Buscar dados do filho selecionado e do responsável
      const selectedChildRaw = await AsyncStorage.getItem('@kidsecurity:selectedChild');
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      
      if (!authRaw) {
        Alert.alert("Erro", "Dados de autenticação não encontrados.");
        return;
      }

      if (!selectedChildRaw) {
        Alert.alert("Atenção", "Você precisa selecionar um filho primeiro!\n\nVá em 'Acessar conta' e escolha qual filho vai receber esta atividade.");
        return;
      }

      const selectedChild = JSON.parse(selectedChildRaw);
      const auth = JSON.parse(authRaw);

      // Criar atividade no backend
      const response = await fetch(API_ENDPOINTS.ATIVIDADES, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          titulo: newActivityTitle.trim(),
          filhoId: selectedChild.id,
          responsavelId: auth.userId,
        }),
      });

      if (!response.ok) {
        throw new Error('Falha ao criar atividade');
      }

      const novaAtividade = await response.json();
      
      // Atualizar lista local
      setActivities(prev => [novaAtividade, ...prev]);
      
      setNewActivityTitle("");
      setIsModalVisible(false);
      Alert.alert("Sucesso", "Atividade criada com sucesso!");
    } catch (error) {
      console.error('Erro ao criar atividade:', error);
      Alert.alert("Erro", "Não foi possível criar a atividade.");
    }
  };

  const handleAddReminder = () => {
    (async () => {
      if (!newReminderTitle.trim() || !reminderDescription.trim()) {
        Alert.alert("Atenção", "Os campos de título e descrição são obrigatórios.");
        return;
      }
      try {
        const selectedChildRaw = await AsyncStorage.getItem('@kidsecurity:selectedChild');
        const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
        
        if (!authRaw) {
          Alert.alert("Erro", "Dados de autenticação não encontrados.");
          return;
        }

        if (!selectedChildRaw) {
          Alert.alert("Atenção", "Você precisa selecionar um filho primeiro!\n\nVá em 'Acessar conta' e escolha qual filho vai receber este lembrete.");
          return;
        }
        
        const selectedChild = JSON.parse(selectedChildRaw);
        const auth = JSON.parse(authRaw);

        // Criar a data do lembrete combinando data, hora e minuto selecionados
        let dataLembrete = null;
        if (showCalendar) {
          const dataCompleta = new Date(selectedDate);
          dataCompleta.setHours(selectedHour);
          dataCompleta.setMinutes(selectedMinute);
          dataCompleta.setSeconds(0);
          dataCompleta.setMilliseconds(0);
          dataLembrete = dataCompleta.toISOString();
        }

        const body: any = {
          titulo: newReminderTitle.trim(),
          descricao: reminderDescription.trim(),
          filhoId: selectedChild.id,
          responsavelId: auth.userId,
        };

        // Adicionar dataLembrete apenas se foi definida
        if (dataLembrete) {
          body.dataLembrete = dataLembrete;
        }

        console.log('Criando lembrete:', body);

        const response = await fetch(API_ENDPOINTS.LEMBRETES, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${auth.token}`,
          },
          body: JSON.stringify(body),
        });
        if (!response.ok) throw new Error('Falha ao criar lembrete');

        const novo = await response.json();
        setReminders(prev => [novo, ...prev]);
        setNewReminderTitle("");
        setReminderDescription("");
        setSelectedDate(new Date());
        setSelectedHour(0);
        setSelectedMinute(0);
        setShowCalendar(false);
        setIsReminderModalVisible(false);
        Alert.alert("Sucesso", "Lembrete criado com sucesso!");
      } catch (e) {
        console.error('Erro ao criar lembrete:', e);
        Alert.alert('Erro', 'Não foi possível criar o lembrete.');
      }
    })();
  };

  const getMonthName = (date: Date) => {
    const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    return months[date.getMonth()];
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    // Adiciona espaços vazios antes do primeiro dia
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    // Adiciona os dias do mês
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  const changeMonth = (direction: number) => {
    const newDate = new Date(selectedDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setSelectedDate(newDate);
  };

  const incrementHour = () => {
    setSelectedHour((prev) => (prev + 1) % 24);
  };

  const decrementHour = () => {
    setSelectedHour((prev) => (prev - 1 + 24) % 24);
  };

  const incrementMinute = () => {
    setSelectedMinute((prev) => (prev + 1) % 60);
  };

  const decrementMinute = () => {
    setSelectedMinute((prev) => (prev - 1 + 60) % 60);
  };

  useEffect(() => {
    if (childLocation) {
      setMapRegion(r => ({
        latitude: childLocation.latitude,
        longitude: childLocation.longitude,
        latitudeDelta: r?.latitudeDelta ?? 0.01,
        longitudeDelta: r?.longitudeDelta ?? 0.01,
      }));
    }
  }, [childLocation?.latitude, childLocation?.longitude]);

  const renderLocationMap = () => {
    if (Platform.OS === 'web') {
      // Placeholder on web to avoid importing native-only maps
      return (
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
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Text style={{ color: '#003366' }}>Mapa indisponível na Web</Text>
          </View>
        </View>
      );
    }

  // Native platforms: require react-native-maps dynamically
  const Maps = require('react-native-maps');
  const MapViewNative = Maps.default;
  const MarkerNative = Maps.Marker;
  const CircleNative = Maps.Circle;
  const latitude = childLocation?.latitude ?? -18.9127;
  const longitude = childLocation?.longitude ?? -48.2755;
  const region = mapRegion ?? { latitude, longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 };

    return (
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
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 3.84,
        }}>
          <MapViewNative
            ref={mapRef}
            style={{ flex: 1 }}
            region={region}
            provider={Maps.PROVIDER_GOOGLE}
          >
            {/* Zonas seguras: apenas alfinete; ao tocar mostra o raio */}
            {safeZones.map(z => (
              <React.Fragment key={z.id}>
                <MarkerNative
                  coordinate={{ latitude: z.latitude, longitude: z.longitude }}
                  title={z.name}
                  description={expandedZoneIds[z.id] ? `${Math.round(z.radius)}m de raio` : 'Toque para ver o raio'}
                  onPress={() => setExpandedZoneIds(prev => ({ ...prev, [z.id]: !prev[z.id] }))}
                >
                  <View style={{ alignItems: 'center' }}>
                    <View style={{ backgroundColor: expandedZoneIds[z.id] ? '#2ecc71' : '#0b2d4d', borderRadius: 16, padding: 6, borderWidth: 2, borderColor: '#fff' }}>
                      <Ionicons name="pin" size={18} color="#fff" />
                    </View>
                    <Text style={{ backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, marginTop: 4, fontSize: 10, color: '#0b2d4d' }}>{z.name}</Text>
                  </View>
                </MarkerNative>
                {expandedZoneIds[z.id] && (
                  <CircleNative
                    center={{ latitude: z.latitude, longitude: z.longitude }}
                    radius={z.radius}
                    strokeColor="rgba(46, 204, 113, 0.9)"
                    fillColor="rgba(46, 204, 113, 0.25)"
                    strokeWidth={2}
                  />
                )}
              </React.Fragment>
            ))}
            <MarkerNative
              coordinate={{ latitude, longitude }}
              title="Localização do Filho"
              description={childLocation?.ts ? `Atualizado: ${new Date(childLocation.ts).toLocaleTimeString()}` : "Sem atualização recente"}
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
            </MarkerNative>
          </MapViewNative>
          {/* Botão atualizar manualmente */}
          <TouchableOpacity
            onPress={() => selectedChild?.id && fetchChildLocation(selectedChild.id)}
            style={{ position: 'absolute', right: 10, top: 10, backgroundColor: '#003366', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}
            disabled={loadingLocation}
          >
            <Text style={{ color: '#fff', fontSize: 12 }}>{loadingLocation ? 'Atualizando...' : 'Atualizar'}</Text>
          </TouchableOpacity>
          {/* Nova zona */}
          <TouchableOpacity
            onPress={() => setIsZoneModalVisible(true)}
            style={{ position: 'absolute', left: 10, top: 10, backgroundColor: '#2ecc71', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}
          >
            <Text style={{ color: '#003366', fontSize: 12 }}>Nova zona</Text>
          </TouchableOpacity>
          {!childLocation && (
            <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)', padding: 6 }}>
              <Text style={{ color: '#fff', fontSize: 12, textAlign: 'center' }}>Aguardando primeira localização...</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  // ===== Safe Zones helpers =====
  const zonesKey = (childId: number) => `@kidsecurity:safeZones:${childId}`;
  const uid = () => `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
  const toRad = (v: number) => (v * Math.PI) / 180;
  const distanceInMeters = (aLat: number, aLon: number, bLat: number, bLon: number) => {
    const R = 6371000;
    const dLat = toRad(bLat - aLat);
    const dLon = toRad(bLon - aLon);
    const lat1 = toRad(aLat);
    const lat2 = toRad(bLat);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  };

  const loadSafeZones = async (childId: number) => {
    try {
      const raw = await AsyncStorage.getItem(zonesKey(childId));
      const list: SafeZone[] = raw ? JSON.parse(raw) : [];
      setSafeZones(list);
      zoneStatusRef.current = {};
      lastNotifyRef.current = {};
    } catch {}
  };

  const saveSafeZones = async (childId: number, list: SafeZone[]) => {
    setSafeZones(list);
    try { await AsyncStorage.setItem(zonesKey(childId), JSON.stringify(list)); } catch {}
  };

  const checkGeofencesAndNotify = async (lat: number, lon: number) => {
    if (!selectedChild?.id || safeZones.length === 0) return;
    for (const z of safeZones) {
      const inside = distanceInMeters(lat, lon, z.latitude, z.longitude) <= z.radius;
      const wasInside = zoneStatusRef.current[z.id] ?? true;
      zoneStatusRef.current[z.id] = inside;
      if (wasInside && !inside) {
        const last = lastNotifyRef.current[z.id] || 0;
        const now = Date.now();
        if (now - last < 60000) continue;
        lastNotifyRef.current[z.id] = now;
        try {
          await Notifications.scheduleNotificationAsync({
            content: { title: 'Zona segura', body: `Saiu da zona: ${z.name}`, data: { type: 'geofence_exit', zoneId: z.id, childId: selectedChild.id }, sound: true },
            trigger: null
          });
        } catch {}
        try { await sendTemplateMessage(`Alerta: você saiu da zona segura "${z.name}". Tudo bem?`); } catch {}
      }
    }
  };

  const handleDeleteAtividade = async (atividadeId: number) => {
    Alert.alert(
      "Confirmar exclusão",
      "Tem certeza que deseja excluir esta atividade?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
              if (!authRaw) return;
              const auth = JSON.parse(authRaw);

              const response = await fetch(API_ENDPOINTS.DELETAR_ATIVIDADE(atividadeId), {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${auth.token}`,
                },
              });

              if (response.ok) {
                setActivities(prev => prev.filter(a => a.id !== atividadeId));
                Alert.alert("Sucesso", "Atividade excluída!");
              } else {
                throw new Error('Falha ao excluir');
              }
            } catch (error) {
              console.error('Erro ao excluir atividade:', error);
              Alert.alert("Erro", "Não foi possível excluir a atividade.");
            }
          }
        }
      ]
    );
  };

  const handleDeleteLembrete = async (lembreteId: number) => {
    Alert.alert(
      "Confirmar exclusão",
      "Tem certeza que deseja excluir este lembrete?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
              if (!authRaw) return;
              const auth = JSON.parse(authRaw);

              const response = await fetch(API_ENDPOINTS.DELETAR_LEMBRETE(lembreteId), {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${auth.token}`,
                },
              });

              if (response.ok) {
                setReminders(prev => prev.filter(l => l.id !== lembreteId));
                Alert.alert("Sucesso", "Lembrete excluído!");
              } else {
                throw new Error('Falha ao excluir');
              }
            } catch (error) {
              console.error('Erro ao excluir lembrete:', error);
              Alert.alert("Erro", "Não foi possível excluir o lembrete.");
            }
          }
        }
      ]
    );
  };

  const renderTaskManagement = () => (
    <View>
      <Text style={{ marginTop: 20, marginLeft: 15, fontWeight: "bold", fontSize: 18 }}>Gerenciamento de Tarefas</Text>
      <View style={{ flexDirection: "row", justifyContent: "space-around", marginTop: 15 }}>
        <TouchableOpacity 
          style={{ alignItems: "center" }}
          onPress={() => handleScreenChange("atividades")}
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

        {/* Botão de Relatório removido temporariamente (feature postergada) */}

        <TouchableOpacity 
          style={{ alignItems: "center" }}
          onPress={() => handleScreenChange("lembretes")}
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
  );

  const renderChat = () => (
    <ChatPanel
      messages={messages}
      messageText={messageText}
      onChangeMessageText={setMessageText}
      onSend={sendChatMessage}
      loading={loadingChat}
      scrollRef={chatScrollRef}
      determineIsMine={(m) => (selectedChild ? m.remetenteId !== selectedChild.id : true)}
      maxHeight={220}
      quickTemplates={[
        { icon: 'chatbubbles-outline', label: 'Já chegou?', msg: 'Oi! Chegou bem? Me avise por favor.' },
        { icon: 'navigate-outline',    label: 'Onde está?', msg: 'Pode me enviar sua localização atual?' },
        { icon: 'call-outline',        label: 'Me ligue',   msg: 'Pode me ligar quando puder?' },
        { icon: 'alarm-outline',       label: 'Lembrete',   msg: 'Não esqueça seu compromisso agora há pouco.' },
        { icon: 'home-outline',        label: 'Voltar p/ casa', msg: 'Hora de voltar para casa, tudo bem?' },
      ]}
      onTemplatePress={sendTemplateMessage}
      templatesDisabled={!selectedChild}
    />
  );

  // Lista simples das zonas salvas com opção de apagar
  const renderSafeZonesList = () => {
    if (!selectedChild?.id || safeZones.length === 0) return null;
    return (
      <View style={{ marginTop: 10 }}>
        <Text style={{ marginLeft: 15, fontWeight: 'bold', fontSize: 18 }}>Zonas Seguras</Text>
        <View style={{ backgroundColor: '#fff', margin: 15, borderRadius: 12, padding: 10, elevation: 2 }}>
          {safeZones.map((z) => (
            <View key={z.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: '#e5e7eb' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#0b2d4d', fontWeight: '600' }}>{z.name}</Text>
                <Text style={{ color: '#6b7280', fontSize: 12 }}>{Math.round(z.radius)} m</Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  Alert.alert('Excluir zona', `Deseja remover a zona "${z.name}"?`, [
                    { text: 'Cancelar', style: 'cancel' },
                    { text: 'Excluir', style: 'destructive', onPress: () => selectedChild?.id && saveSafeZones(selectedChild.id, safeZones.filter(s => s.id !== z.id)) }
                  ]);
                }}
                style={{ paddingHorizontal: 10, paddingVertical: 6 }}
              >
                <Ionicons name="trash-outline" size={20} color="#e11d48" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>
    );
  };

  // Modal para criar uma nova zona segura (mobile); na Web mostra aviso
  const renderZoneModal = () => {
    return (
      <Modal
        visible={isZoneModalVisible}
        transparent={true}
        animationType={Platform.OS === 'web' ? 'fade' : 'slide'}
        onRequestClose={() => setIsZoneModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: Platform.OS === 'web' ? 'center' : 'flex-end' }}>
          {Platform.OS === 'web' ? (
            <View style={{ backgroundColor: '#fff', marginHorizontal: 20, borderRadius: 12, padding: 20 }}>
              <Text style={{ color: '#0b2d4d', fontWeight: '600', fontSize: 16, marginBottom: 10 }}>Zonas seguras</Text>
              <Text style={{ color: '#374151', marginBottom: 15 }}>A criação de zonas é suportada apenas em dispositivos móveis no momento.</Text>
              <TouchableOpacity onPress={() => setIsZoneModalVisible(false)} style={{ alignSelf: 'flex-end', backgroundColor: '#0b2d4d', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8 }}>
                <Text style={{ color: '#fff' }}>Fechar</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ backgroundColor: '#ffffff', borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingTop: 10, paddingBottom: 20 }}>
              {/* Header */}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}>
                <TouchableOpacity onPress={() => { setIsZoneModalVisible(false); setNewZone({ name: '', latitude: null, longitude: null, radius: 300 }); }}>
                  <Text style={{ color: '#ef4444', fontSize: 16 }}>Cancelar</Text>
                </TouchableOpacity>
                <Text style={{ color: '#0b2d4d', fontWeight: '700' }}>Nova Zona</Text>
                <TouchableOpacity
                  onPress={() => {
                    if (!selectedChild?.id || !newZone.latitude || !newZone.longitude || !newZone.name.trim()) return;
                    const zone = { id: uid(), name: newZone.name.trim(), latitude: newZone.latitude, longitude: newZone.longitude, radius: newZone.radius };
                    saveSafeZones(selectedChild.id, [...safeZones, zone]);
                    setIsZoneModalVisible(false);
                    setNewZone({ name: '', latitude: null, longitude: null, radius: 300 });
                  }}
                  disabled={!(selectedChild?.id && newZone.latitude && newZone.longitude && newZone.name.trim())}
                >
                  <Text style={{ color: (selectedChild?.id && newZone.latitude && newZone.longitude && newZone.name.trim()) ? '#10b981' : '#9ca3af', fontSize: 16 }}>Salvar</Text>
                </TouchableOpacity>
              </View>

              {/* Mapa para escolher centro da zona */}
              <View style={{ height: 250, margin: 16, borderRadius: 12, overflow: 'hidden' }}>
                {(() => {
                  const Maps = require('react-native-maps');
                  const MapComp = Maps.default;
                  const CircleComp = Maps.Circle;
                  const MarkerComp = Maps.Marker;
                  const center = newZone.latitude && newZone.longitude ? { latitude: newZone.latitude, longitude: newZone.longitude } : (mapRegion ?? { latitude: -18.9127, longitude: -48.2755, latitudeDelta: 0.01, longitudeDelta: 0.01 });
                  return (
                    <MapComp
                      style={{ flex: 1 }}
                      initialRegion={mapRegion ?? { latitude: center.latitude, longitude: center.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
                      onLongPress={(e: any) => {
                        const { latitude: lat, longitude: lon } = e.nativeEvent.coordinate;
                        setNewZone(prev => ({ ...prev, latitude: lat, longitude: lon }));
                      }}
                    >
                      {newZone.latitude && newZone.longitude && (
                        <>
                          <CircleComp
                            center={{ latitude: newZone.latitude, longitude: newZone.longitude }}
                            radius={newZone.radius}
                            strokeColor="rgba(59,130,246,0.9)"
                            fillColor="rgba(59,130,246,0.25)"
                            strokeWidth={2}
                          />
                          <MarkerComp coordinate={{ latitude: newZone.latitude, longitude: newZone.longitude }} />
                        </>
                      )}
                    </MapComp>
                  );
                })()}
              </View>

              {/* Nome e raio */}
              <View style={{ marginHorizontal: 16 }}>
                <View style={{ backgroundColor: '#f3f4f6', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 12 }}>
                  <TextInput
                    value={newZone.name}
                    onChangeText={(t) => setNewZone(prev => ({ ...prev, name: t }))}
                    placeholder="Nome da zona (ex: Escola)"
                    placeholderTextColor="#9ca3af"
                    style={{ color: '#111827' }}
                  />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ color: '#374151' }}>Raio: {Math.round(newZone.radius)} m</Text>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity onPress={() => setNewZone(prev => ({ ...prev, radius: Math.max(50, prev.radius - 50) }))} style={{ backgroundColor: '#e5e7eb', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 }}>
                      <Text style={{ color: '#111827' }}>-50m</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setNewZone(prev => ({ ...prev, radius: Math.min(2000, prev.radius + 50) }))} style={{ backgroundColor: '#e5e7eb', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 }}>
                      <Text style={{ color: '#111827' }}>+50m</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <Text style={{ color: '#6b7280', fontSize: 12, marginTop: 8 }}>Dica: toque e segure no mapa para definir o centro.</Text>
              </View>
            </View>
          )}
        </View>
      </Modal>
    );
  };


  const renderScreen = () => {
    if (activeScreen === "home") {
      return (
        <View>
          <ProfileCard />
          {renderLocationMap()}
          {renderSafeZonesList()}
          {renderTaskManagement()}
          {renderChat()}
          {renderZoneModal()}
        </View>
      );
    }

    switch (activeScreen) {
case "atividades":
  return (
    <View style={{ flex: 1, backgroundColor: "#003366", paddingBottom: 100 }}>
      {/* Back Button */}
      <TouchableOpacity 
        onPress={() => handleScreenChange("home")}
        style={{ 
          position: 'absolute',
          top: 20,
          left: 15,
          zIndex: 10
        }}
      >
        <Ionicons name="arrow-back-circle-outline" size={35} color="#fff" />
      </TouchableOpacity>

      {/* Title Section */}
      <View style={{ 
        marginTop: 80,
        marginBottom: 20,
        paddingHorizontal: 20
      }}>
        <Text style={{ 
          color: "#fff", 
          fontSize: 40, 
          fontWeight: "600",
        }}>
          Atividades
        </Text>
      </View>

      {/* Lista de Atividades com FlatList */}
      <FlatList
        data={activities}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ 
          paddingHorizontal: 20,
          paddingBottom: 100,
          flexGrow: 1
        }}
        renderItem={({ item }) => (
          <View style={{
            backgroundColor: "#0b2d4d",
            padding: 15,
            borderRadius: 10,
            marginBottom: 10,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between"
          }}>
            <Text style={{ color: "#fff", fontSize: 16, flex: 1 }}>{item.titulo}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              {item.concluida && (
                <Ionicons name="checkmark-circle" size={24} color="#2ecc71" />
              )}
              <TouchableOpacity onPress={() => handleDeleteAtividade(item.id)}>
                <Ionicons name="trash-outline" size={24} color="#e74c3c" />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center", minHeight: 300 }}>
            <Text style={{ 
              fontSize: 18,
              color: "#fff",
              marginBottom: 20
            }}>
              Nenhuma atividade
            </Text>
          </View>
        }
      />

      {/* Botão Nova Atividade */}
      <View style={{
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
      }}>
        <TouchableOpacity 
          onPress={() => setIsModalVisible(true)}
          style={{
            backgroundColor: "#2ecc71",
            paddingVertical: 15,
            borderRadius: 25,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8
          }}
        >
          <Ionicons name="add-circle-outline" size={24} color="#fff" />
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "500" }}>
            Nova atividade
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modal Nova Atividade */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          justifyContent: 'center',
          paddingHorizontal: 20
        }}>
          <View style={{
            backgroundColor: '#bbb4b4ff',
            borderRadius: 15,
            padding: 20
          }}>
            {/* Header do Modal */}
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 20
            }}>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <Text style={{ color: '#ff0000ff', fontSize: 16 }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleAddActivity}>
                <Text style={{ color: '#050505ff', fontSize: 16, fontWeight: '600' }}>Cadastrar</Text>
              </TouchableOpacity>
            </View>

            {/* Input */}
            <TextInput
              value={newActivityTitle}
              onChangeText={setNewActivityTitle}
              placeholder="Digite o título da atividade"
              style={{
                borderBottomWidth: 1,
                borderBottomColor: '#ddd',
                paddingVertical: 8,
                fontSize: 16
              }}
              autoFocus={true}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
      // caso "relatorio" removido (feature postergada)
      case "lembretes":
        return (
          <View style={{ flex: 1, backgroundColor: "#003366", paddingBottom: 100 }}>
            {/* Back Button */}
            <TouchableOpacity 
              onPress={() => handleScreenChange("home")}
              style={{ 
                position: 'absolute',
                top: 20,
                left: 15,
                zIndex: 10
              }}
            >
              <Ionicons name="arrow-back-circle-outline" size={35} color="#fff" />
            </TouchableOpacity>

            {/* Title Section */}
            <View style={{ 
              marginTop: 80,
              marginBottom: 20,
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

            {/* Lista de Lembretes com FlatList */}
            <FlatList
              data={reminders}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={{ 
                paddingHorizontal: 20,
                paddingBottom: 100,
                flexGrow: 1
              }}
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
                    <View style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: 8
                    }}>
                      <Text style={{ 
                        color: "#fff", 
                        fontSize: 18,
                        fontWeight: "600",
                        flex: 1
                      }}>
                        {item.titulo}
                      </Text>
                      <TouchableOpacity onPress={() => handleDeleteLembrete(item.id)}>
                        <Ionicons name="trash-outline" size={24} color="#e74c3c" />
                      </TouchableOpacity>
                    </View>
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
              ListEmptyComponent={
                <View style={{ flex: 1, justifyContent: "center", alignItems: "center", minHeight: 300 }}>
                  <Text style={{ 
                    fontSize: 18,
                    color: "#fff",
                    marginBottom: 20
                  }}>
                    Nenhum lembrete
                  </Text>
                </View>
              }
            />

            {/* Botão Novo Lembrete */}
            <View style={{
              position: 'absolute',
              bottom: 20,
              left: 20,
              right: 20,
            }}>
              <TouchableOpacity 
                onPress={() => setIsReminderModalVisible(true)}
                style={{
                  backgroundColor: "#ff9307ff",
                  paddingVertical: 15,
                  borderRadius: 25,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8
                }}
              >
                <Ionicons name="add-circle-outline" size={24} color="#fff" />
                <Text style={{ color: "#fff", fontSize: 16, fontWeight: "500" }}>
                  Novo lembrete
                </Text>
              </TouchableOpacity>
            </View>

            {/* Modal Novo Lembrete */}
            <Modal
              visible={isReminderModalVisible}
              transparent={true}
              animationType="slide"
              onRequestClose={() => setIsReminderModalVisible(false)}
            >
              <View style={{
                flex: 1,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                justifyContent: 'flex-end'
              }}>
                <View style={{
                  backgroundColor: '#4a5568',
                  borderTopLeftRadius: 20,
                  borderTopRightRadius: 20,
                  paddingTop: 10,
                  height: '85%'
                }}>
                  {/* Header Tabs */}
                  <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-around',
                    paddingVertical: 15,
                    borderBottomWidth: 1,
                    borderBottomColor: '#666'
                  }}>
                    <TouchableOpacity onPress={() => setIsReminderModalVisible(false)}>
                      <Text style={{ color: '#fff', fontSize: 16 }}>Cancelar</Text>
                    </TouchableOpacity>
                    <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Novo Lembrete</Text>
                    <TouchableOpacity onPress={handleAddReminder}>
                      <Text style={{ color: '#fff', fontSize: 16 }}>Adicionar</Text>
                    </TouchableOpacity>
                  </View>

                  <ScrollView style={{ flex: 1 }}>
                    {/* Campo de Nome do Lembrete */}
                    <View style={{
                      backgroundColor: '#d1d5db',
                      margin: 15,
                      borderRadius: 10,
                      padding: 15
                    }}>
                      <TextInput
                        value={newReminderTitle}
                        onChangeText={setNewReminderTitle}
                        placeholder="Nome do lembrete"
                        placeholderTextColor="#9ca3af"
                        style={{
                          fontSize: 16,
                          color: '#000',
                          paddingVertical: 5,
                          fontWeight: '500'
                        }}
                      />
                    </View>

                    {/* Campo de Descrição */}
                    <View style={{
                      backgroundColor: '#d1d5db',
                      marginHorizontal: 15,
                      marginBottom: 15,
                      borderRadius: 10,
                      padding: 15
                    }}>
                      <TextInput
                        value={reminderDescription}
                        onChangeText={setReminderDescription}
                        placeholder="Informações adicionais..."
                        placeholderTextColor="#9ca3af"
                        style={{
                          fontSize: 14,
                          color: '#000',
                          paddingVertical: 5
                        }}
                      />
                    </View>

                    {/* Detalhes Dropdown */}
                    <TouchableOpacity
                      onPress={() => setShowCalendar(!showCalendar)}
                      style={{
                        backgroundColor: '#d1d5db',
                        marginHorizontal: 15,
                        marginBottom: 15,
                        borderRadius: 10,
                        padding: 15,
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <Text style={{ color: '#000', fontSize: 14 }}>Detalhes</Text>
                      <Ionicons name={showCalendar ? "chevron-up" : "chevron-down"} size={20} color="#000" />
                    </TouchableOpacity>

                    {/* Calendário (aparece quando showCalendar é true) */}
                    {showCalendar && (
                      <View style={{
                        backgroundColor: '#d1d5db',
                        marginHorizontal: 15,
                        borderRadius: 10,
                        padding: 15
                      }}>
                        {/* Header do Calendário */}
                        <View style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 15
                        }}>
                          <TouchableOpacity onPress={() => changeMonth(-1)}>
                            <Ionicons name="chevron-back" size={24} color="#000" />
                          </TouchableOpacity>
                          <Text style={{ fontSize: 16, fontWeight: '600', color: '#000' }}>
                            {getMonthName(selectedDate)} {selectedDate.getFullYear()}
                          </Text>
                          <TouchableOpacity onPress={() => changeMonth(1)}>
                            <Ionicons name="chevron-forward" size={24} color="#000" />
                          </TouchableOpacity>
                        </View>

                        {/* Dias da Semana */}
                        <View style={{
                          flexDirection: 'row',
                          justifyContent: 'space-around',
                          marginBottom: 10
                        }}>
                          {['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'].map((day) => (
                            <Text key={day} style={{ fontSize: 10, color: '#6b7280', width: 35, textAlign: 'center' }}>
                              {day}
                            </Text>
                          ))}
                        </View>

                        {/* Grade de Dias */}
                        <View style={{ gap: 5 }}>
                          {Array.from({ length: Math.ceil(getDaysInMonth(selectedDate).length / 7) }).map((_, weekIndex) => (
                            <View key={weekIndex} style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                              {getDaysInMonth(selectedDate).slice(weekIndex * 7, (weekIndex + 1) * 7).map((day, dayIndex) => (
                                <TouchableOpacity
                                  key={dayIndex}
                                  onPress={() => {
                                    if (day) {
                                      const newDate = new Date(selectedDate);
                                      newDate.setDate(day);
                                      setSelectedDate(newDate);
                                    }
                                  }}
                                  style={{
                                    width: 35,
                                    height: 35,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    backgroundColor: day === selectedDate.getDate() ? '#3b82f6' : 'transparent',
                                    borderRadius: 17.5
                                  }}
                                >
                                  <Text style={{ 
                                    color: day === selectedDate.getDate() ? '#fff' : '#000', 
                                    fontSize: 14 
                                  }}>
                                    {day || ''}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </View>
                          ))}
                        </View>

                        {/* Seleção de Hora */}
                        <View style={{
                          flexDirection: 'row',
                          justifyContent: 'center',
                          alignItems: 'center',
                          marginTop: 20,
                          gap: 10
                        }}>
                          <View style={{ alignItems: 'center' }}>
                            <Text style={{ fontSize: 10, color: '#6b7280', marginBottom: 5 }}>Hora</Text>
                            <TouchableOpacity onPress={incrementHour}>
                              <Ionicons name="chevron-up" size={20} color="#000" />
                            </TouchableOpacity>
                            <View style={{
                              backgroundColor: '#9ca3af',
                              borderRadius: 20,
                              width: 50,
                              height: 50,
                              justifyContent: 'center',
                              alignItems: 'center',
                              marginVertical: 5
                            }}>
                              <Text style={{ fontSize: 18, fontWeight: '600', color: '#000' }}>
                                {selectedHour.toString().padStart(2, '0')}
                              </Text>
                            </View>
                            <TouchableOpacity onPress={decrementHour}>
                              <Ionicons name="chevron-down" size={20} color="#000" />
                            </TouchableOpacity>
                          </View>

                          <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#000', marginTop: 20 }}>:</Text>

                          <View style={{ alignItems: 'center' }}>
                            <Text style={{ fontSize: 10, color: '#6b7280', marginBottom: 5 }}>Minuto</Text>
                            <TouchableOpacity onPress={incrementMinute}>
                              <Ionicons name="chevron-up" size={20} color="#000" />
                            </TouchableOpacity>
                            <View style={{
                              backgroundColor: '#9ca3af',
                              borderRadius: 20,
                              width: 50,
                              height: 50,
                              justifyContent: 'center',
                              alignItems: 'center',
                              marginVertical: 5
                            }}>
                              <Text style={{ fontSize: 18, fontWeight: '600', color: '#000' }}>
                                {selectedMinute.toString().padStart(2, '0')}
                              </Text>
                            </View>
                            <TouchableOpacity onPress={decrementMinute}>
                              <Ionicons name="chevron-down" size={20} color="#000" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    )}
                  </ScrollView>
                </View>
              </View>
            </Modal>
          </View>
        );
      default:
        return null;
    }
  };

  // Se estiver na tela de atividades ou lembretes, retorna apenas o conteúdo dela
  if (activeScreen === "atividades" || activeScreen === "lembretes") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#003366' }} edges={['top', 'left', 'right']}>
        {renderScreen()}
      </SafeAreaView>
    );
  }

  // Para todas as outras telas, mantém o layout com header e footer
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f5f5f5" }} edges={['top','left','right']}>
      {/* Header fixo no topo */}
      <HeaderBar
        titleBadge="CONTA RESPONSÁVEL"
        onToggleDrawer={toggleDrawer}
        onLogout={handleLogout}
        rightExtras={(
          <TouchableOpacity onPress={() => navigation.navigate('AccessAccount')}>
            <Ionicons name="person-circle-outline" size={35} color="#fff" />
          </TouchableOpacity>
        )}
      />

      {/* Área rolável do corpo */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: Math.max(140, insets.bottom + 120) }}
          nestedScrollEnabled
        >
          {renderScreen()}
        </ScrollView>
      </KeyboardAvoidingView>

  {/* Footer flutuante */}
  <FooterNav onHelp={handleHelp} onInfo={handleInfo} onSettings={() => {}} />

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
                  Conta Responsável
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
                  setIsChildDataModalVisible(true);
                }}
              >
                <Ionicons name="briefcase-outline" size={24} color="#fff" />
                <Text style={{ 
                  color: '#fff', 
                  fontSize: 16, 
                  marginLeft: 15,
                  flex: 1
                }}>
                  Dados criança/adolecente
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
                  // Navegar para Autorizações
                }}
              >
                <Ionicons name="checkmark-circle-outline" size={24} color="#fff" />
                <Text style={{ 
                  color: '#fff', 
                  fontSize: 16, 
                  marginLeft: 15,
                  flex: 1
                }}>
                  Autorizações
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
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal Dados da Criança/Adolescente */}
      <Modal
        visible={isChildDataModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsChildDataModalVisible(false)}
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
                Dados Criança/Adolescente
              </Text>
              <TouchableOpacity onPress={() => setIsChildDataModalVisible(false)}>
                <Ionicons name="close-circle" size={28} color="#003366" />
              </TouchableOpacity>
            </View>

            <ScrollView>
              {selectedChild ? (
                <>
                  <View style={{ marginBottom: 20 }}>
                    <Text style={{ fontSize: 14, color: '#666', marginBottom: 5 }}>Nome:</Text>
                    <View style={{
                      backgroundColor: '#f5f5f5',
                      padding: 15,
                      borderRadius: 10
                    }}>
                      <Text style={{ fontSize: 16, color: '#003366' }}>{selectedChild.nome || 'Não informado'}</Text>
                    </View>
                  </View>

                  <View style={{ marginBottom: 20 }}>
                    <Text style={{ fontSize: 14, color: '#666', marginBottom: 5 }}>Email:</Text>
                    <View style={{
                      backgroundColor: '#f5f5f5',
                      padding: 15,
                      borderRadius: 10
                    }}>
                      <Text style={{ fontSize: 16, color: '#003366' }}>{selectedChild.email || 'Não informado'}</Text>
                    </View>
                  </View>

                  <View style={{ marginBottom: 20 }}>
                    <Text style={{ fontSize: 14, color: '#666', marginBottom: 5 }}>Idade:</Text>
                    <View style={{
                      backgroundColor: '#f5f5f5',
                      padding: 15,
                      borderRadius: 10
                    }}>
                      <Text style={{ fontSize: 16, color: '#003366' }}>{selectedChild.idade || 'Não informada'}</Text>
                    </View>
                  </View>

                  <View style={{ marginBottom: 20 }}>
                    <Text style={{ fontSize: 14, color: '#666', marginBottom: 5 }}>Gênero:</Text>
                    <View style={{
                      backgroundColor: '#f5f5f5',
                      padding: 15,
                      borderRadius: 10
                    }}>
                      <Text style={{ fontSize: 16, color: '#003366' }}>{selectedChild.genero || 'Não informado'}</Text>
                    </View>
                  </View>
                </>
              ) : (
                <Text style={{ textAlign: 'center', color: '#666', fontSize: 16 }}>
                  Nenhum filho selecionado
                </Text>
              )}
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
    </SafeAreaView>
  );
}