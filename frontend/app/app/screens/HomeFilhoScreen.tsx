import { Calendar, LocaleConfig } from 'react-native-calendars';
import { useMemo } from 'react';

// Configuração de idioma para o calendário
LocaleConfig.locales['pt-br'] = {
  monthNames: ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'],
  monthNamesShort: ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'],
  dayNames: ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],
  dayNamesShort: ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],
  today: 'Hoje'
};
LocaleConfig.defaultLocale = 'pt-br';


type Activity = { id: number; titulo: string; concluida?: boolean; data?: string };
type Reminder = { id: number; titulo: string; dataLembrete?: string | null };

function getMarkedDates(
  activities: Activity[],
  reminders: Reminder[]
): Record<string, any> {
  const marked: Record<string, any> = {};
  activities.forEach((a: Activity) => {
    if (a.data) {
      marked[a.data.slice(0, 10)] = {
        marked: true,
        dotColor: "#13c45d",
        activeOpacity: 0,
      };
    }
  });
  reminders.forEach((r: Reminder) => {
    if (r.dataLembrete) {
      const key = r.dataLembrete.slice(0, 10);
      if (marked[key]) {
        marked[key].dots = [
          { key: "atividade", color: "#13c45d" },
          { key: "lembrete", color: "#003366" },
        ];
      } else {
        marked[key] = {
          marked: true,
          dotColor: "#003366",
          activeOpacity: 0,
        };
      }
    }
  });
  return marked;
}

function AgendaVisual({ activities, reminders }: { activities: Activity[]; reminders: Reminder[] }) {
  const markedDates = useMemo(() => getMarkedDates(activities, reminders), [activities, reminders]);
  const [selectedDate, setSelectedDate] = useState<string>("");

  // Filtra atividades/lembretes do dia selecionado
  const atividadesDoDia = useMemo(() =>
    selectedDate
      ? activities.filter(a => a.data && a.data.slice(0, 10) === selectedDate)
      : [],
    [activities, selectedDate]
  );
  const lembretesDoDia = useMemo(() =>
    selectedDate
      ? reminders.filter(r => r.dataLembrete && r.dataLembrete.slice(0, 10) === selectedDate)
      : [],
    [reminders, selectedDate]
  );

  // Resumo dos próximos dias marcados
  const diasMarcados = useMemo(() => {
    const dias: { date: string; atividades: number; lembretes: number }[] = [];
    const allDatesSet = new Set<string>();
    activities.forEach(a => {
      if (a.data) {
        const d = a.data.slice(0, 10);
        allDatesSet.add(d);
      }
    });
    reminders.forEach(r => {
      if (r.dataLembrete) {
        const d = r.dataLembrete.slice(0, 10);
        allDatesSet.add(d);
      }
    });
    const allDates = Array.from(allDatesSet).sort();
    allDates.forEach(date => {
      const atividades = activities.filter(a => a.data && a.data.slice(0, 10) === date).length;
      const lembretes = reminders.filter(r => r.dataLembrete && r.dataLembrete.slice(0, 10) === date).length;
      dias.push({ date, atividades, lembretes });
    });
    // próximos 5 dias marcados
    return dias.filter(d => d.atividades > 0 || d.lembretes > 0).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  }, [activities, reminders]);

  return (
    <View style={{ margin: 16, backgroundColor: "#fff", borderRadius: 12, padding: 12, elevation: 2 }}>
      {/* Resumo dos próximos dias marcados */}
      {diasMarcados.length > 0 && (
        <View style={{ flexDirection: "row", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
          {diasMarcados.map(d => (
            <TouchableOpacity
              key={d.date}
              onPress={() => setSelectedDate(d.date)}
              style={{
                backgroundColor: selectedDate === d.date ? "#13c45d" : "#e5e7eb",
                borderRadius: 8,
                paddingHorizontal: 10,
                paddingVertical: 6,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Text style={{ color: selectedDate === d.date ? "#fff" : "#003366", fontWeight: "bold", fontSize: 13 }}>
                {d.date.split("-").reverse().join("/")}
              </Text>
              {d.atividades > 0 && (
                <View style={{ backgroundColor: "#13c45d", borderRadius: 6, paddingHorizontal: 5, marginLeft: 2 }}>
                  <Text style={{ color: "#fff", fontSize: 12 }}>A: {d.atividades}</Text>
                </View>
              )}
              {d.lembretes > 0 && (
                <View style={{ backgroundColor: "#003366", borderRadius: 6, paddingHorizontal: 5, marginLeft: 2 }}>
                  <Text style={{ color: "#fff", fontSize: 12 }}>L: {d.lembretes}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
      <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 8, color: "#003366" }}>Agenda da Semana</Text>
      <Calendar
        markedDates={{
          ...markedDates,
          ...(selectedDate && {
            [selectedDate]: {
              ...(markedDates[selectedDate] || {}),
              selected: true,
              selectedColor: "#13c45d",
            },
          }),
        }}
        markingType={"multi-dot"}
        theme={{
          backgroundColor: "#fff",
          calendarBackground: "#fff",
          textSectionTitleColor: "#003366",
          selectedDayBackgroundColor: "#13c45d",
          selectedDayTextColor: "#fff",
          todayTextColor: "#ff9307",
          dayTextColor: "#003366",
          dotColor: "#13c45d",
          arrowColor: "#003366",
        }}
        firstDay={1}
        onDayPress={day => setSelectedDate(day.dateString)}
      />
      <Text style={{ fontSize: 13, color: "#666", marginTop: 8 }}>
        Dias com ponto verde possuem atividades, azul possuem lembretes. Toque para ver detalhes.
      </Text>

      {selectedDate && (
        <View style={{ marginTop: 16 }}>
          <Text style={{ fontSize: 15, fontWeight: "bold", color: "#003366", marginBottom: 6 }}>
            {`Itens de ${selectedDate.split("-").reverse().join("/")}`}
          </Text>
          {atividadesDoDia.length === 0 && lembretesDoDia.length === 0 ? (
            <Text style={{ color: "#666", fontSize: 14 }}>Nenhuma atividade ou lembrete para este dia.</Text>
          ) : (
            <>
              {atividadesDoDia.length > 0 && (
                <View style={{ marginBottom: 8 }}>
                  <Text style={{ fontWeight: "bold", color: "#13c45d", marginBottom: 2 }}>Atividades:</Text>
                  {atividadesDoDia.map(a => (
                    <Text key={a.id} style={{ color: "#003366", fontSize: 14, marginBottom: 2 }}>
                      {a.titulo} {a.concluida ? "(Concluída)" : ""}
                    </Text>
                  ))}
                </View>
              )}
              {lembretesDoDia.length > 0 && (
                <View>
                  <Text style={{ fontWeight: "bold", color: "#003366", marginBottom: 2 }}>Lembretes:</Text>
                  {lembretesDoDia.map(l => (
                    <Text key={l.id} style={{ color: "#003366", fontSize: 14, marginBottom: 2 }}>
                      {l.titulo}
                    </Text>
                  ))}
                </View>
              )}
            </>
          )}
        </View>
      )}
    </View>
  );
}
import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform, Modal, Animated, useWindowDimensions, FlatList, TextInput } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { HomeContent } from "../../components/Home/HomeContent";
import { FilhoScreenType } from "../types/screens";
import { DeviceMonitoringService } from "../services/DeviceMonitoringService";
import ProfileCardFilho from "../../components/Home/ui/ProfileCardFilho";
import { API_ENDPOINTS } from "../config/api";
import { initRealtime } from "../config/realtime";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";
import ChatPanel, { ChatMessage as ChatMessageType } from "../components/Chat/ChatPanel";
import HeaderBar from "../components/Layout/HeaderBar";
import FooterNav from "../components/Layout/FooterNav";
import SOSButton from "../components/SOS/SOSButton";

// Using the shared HomeContent component (frontend/app/components/Home/HomeContent)
// which exposes a fixed set of menu buttons. We pass only setActiveScreen to it.

export default function HomeFilhoScreen() {
  const insets = useSafeAreaInsets();
  const [activeScreen, setActiveScreen] = useState<FilhoScreenType>("home");
  const [messageText, setMessageText] = useState<string>("");
  type ChatMessage = ChatMessageType;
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
  // Estado para envio de SOS
  const [sosSending, setSosSending] = useState(false);
  const [sosCooldownUntil, setSosCooldownUntil] = useState<Date | null>(null);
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

  // Carregar dados do usuário, atividades e lembretes ao entrar na página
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
    loadActivities();
    loadReminders();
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

  // SOS button now componentized; old panResponder removed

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

  // Enviar solicitação SOS ao backend (notifica responsável)
  const sendSOSRequest = async () => {
    if (sosSending) return; // evita duplo clique
    if (sosCooldownUntil && sosCooldownUntil > new Date()) {
      const remainingMs = sosCooldownUntil.getTime() - Date.now();
      const remainingSec = Math.ceil(remainingMs / 1000);
      Alert.alert('Aguarde', `Você já enviou um SOS. Tente novamente em ${remainingSec}s.`);
      return;
    }
    setSosSending(true);
    try {
      const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
      if (!authRaw) throw new Error('Auth não encontrado');
      const auth = JSON.parse(authRaw) as { token?: string };
      const resp = await fetch(API_ENDPOINTS.SEND_SOS, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${auth.token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!resp.ok) {
        let msg = 'Falha ao enviar SOS.';
        try { const txt = await resp.text(); if (txt) msg = txt; } catch {}
        Alert.alert('Erro', msg);
      } else {
        setSosCooldownUntil(new Date(Date.now() + 120000)); // 2 min de cooldown
        Alert.alert('SOS enviado', 'Seu responsável foi notificado.');
        setIsSOSConfirmVisible(false);
      }
    } catch (e) {
      console.error('Erro ao enviar SOS', e);
      Alert.alert('Erro', 'Não foi possível enviar o SOS.');
    } finally {
      setSosSending(false);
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
              paddingHorizontal: 2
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
    default:
      return (
        <View>
          <ProfileCardFilho />
          <AgendaVisual activities={activities} reminders={reminders} />
          <HomeContent setActiveScreen={handleScreenChange} />
          {/* Chat - conversa com o responsável */}
          <ChatPanel
            messages={messages}
            messageText={messageText}
            onChangeMessageText={setMessageText}
            onSend={sendChatMessage}
            loading={loadingChat}
            scrollRef={chatScrollRef}
            determineIsMine={(m) => (chatPartnerId ? m.remetenteId !== chatPartnerId : false)}
            variant="compact"
            maxHeight={200}
          />
        </View>
      );
    }
  };

  // Se estiver na tela de atividades ou lembretes, retorna apenas o conteúdo dela (com SafeArea)
  if (activeScreen === "atividades" || activeScreen === "lembretes") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#003366' }} edges={['top', 'left', 'right']}> 
        {renderScreen()}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f5f5f5" }} edges={['top', 'left', 'right']}>
      {/* Header */}
      <HeaderBar
        titleBadge="CONTA FILHO(A)"
        onToggleDrawer={toggleDrawer}
        onLogout={handleLogout}
      />

      {/* Conteúdo da Tela com KeyboardAvoidingView */}
      <KeyboardAvoidingView 
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      >
        <ScrollView 
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: Math.max(120, insets.bottom + 100) }} // Espaço para o footer
        >
          {renderScreen()}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Footer Navigation */}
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
                disabled={sosSending}
              >
                <Text style={{ color: '#111827', fontWeight: '600' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, backgroundColor: '#ef4444', paddingVertical: 12, borderRadius: 10, alignItems: 'center', opacity: sosSending ? 0.7 : 1 }}
                onPress={sendSOSRequest}
                activeOpacity={0.8}
                disabled={sosSending}
              >
                <Text style={{ color: '#fff', fontWeight: '700' }}>{sosSending ? 'Enviando...' : 'Enviar SOS'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Floating SOS Button (Draggable) */}
      <SOSButton initialX={Math.max(20, width - 100)} initialY={Math.max(120, height - 280)} onPress={() => setIsSOSConfirmVisible(true)} />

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
    </SafeAreaView>
  );
}