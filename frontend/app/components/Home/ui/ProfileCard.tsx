import React, { useEffect, useState } from "react";
import { View, Text, Image, Platform, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_ENDPOINTS } from "../../../app/config/api";

type ChildData = {
    id: number;
    nome: string;
    email: string;
    dataNascimento?: string;
    fotoPerfilUrl?: string;
    tempoUsoHoje: number;
    bateriaNivel: number;
    ultimaAtualizacao?: string;
};

type AuthData = {
    token: string;
    userId: number;
    accountType: "responsavel" | "filho";
};

export default function ProfileCard() {
    const [childData, setChildData] = useState<ChildData | null>(null);
    const [loading, setLoading] = useState(true);
    const [imageError, setImageError] = useState(false);

    // Função para buscar dados atualizados do backend
    const fetchChildData = async () => {
        try {
            const selectedChildRaw = await AsyncStorage.getItem('@kidsecurity:selectedChild');
            if (!selectedChildRaw) return;
            
            const cachedChild = JSON.parse(selectedChildRaw) as ChildData;
            
            // Tenta buscar dados atualizados do backend
            const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
            if (!authRaw) {
                setChildData(cachedChild);
                return;
            }
            
            const auth = JSON.parse(authRaw) as AuthData;
            const response = await fetch(API_ENDPOINTS.USER_BY_ID(cachedChild.id), {
                headers: {
                    'Authorization': `Bearer ${auth.token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const updatedData = await response.json();
                // Atualiza estado e cache
                setChildData(updatedData);
                await AsyncStorage.setItem('@kidsecurity:selectedChild', JSON.stringify(updatedData));
            } else {
                // Se falhar, usa dados em cache
                setChildData(cachedChild);
            }
        } catch (e) {
            console.error("Erro ao carregar dados do filho:", e);
            // Em caso de erro, tenta usar cache
            const selectedChildRaw = await AsyncStorage.getItem('@kidsecurity:selectedChild');
            if (selectedChildRaw) {
                const cachedChild = JSON.parse(selectedChildRaw) as ChildData;
                setChildData(cachedChild);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchChildData();
        
        // Atualiza dados a cada 30 segundos
        const interval = setInterval(() => {
            fetchChildData();
        }, 30000);

        return () => clearInterval(interval);
    }, []);

    // Reseta estado de erro da imagem quando a URL muda
    useEffect(() => {
        setImageError(false);
    }, [childData?.fotoPerfilUrl]);

    const calculateAge = (birthDate?: string): number | null => {
        if (!birthDate) return null;
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return age;
    };

    const formatTime = (minutes: number): string => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}:${mins.toString().padStart(2, '0')}h`;
    };

    if (loading) {
        return (
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#0b2d4d",
                    borderRadius: 40,
                    padding: 20,
                    margin: 12,
                }}
            >
                <ActivityIndicator color="#fff" />
            </View>
        );
    }

    const displayName = childData?.nome || "Filho não selecionado";
    const age = calculateAge(childData?.dataNascimento);
    const displayNameWithAge = age ? `${displayName} | ${age} anos` : displayName;
    
    const tempoUso = childData?.tempoUsoHoje || 0;
    const bateria = childData?.bateriaNivel || 100;
    
    // Calcular porcentagens para as barras (exemplo: tempo de uso máximo 8h = 480min)
    const tempoPercentage = Math.min((tempoUso / 480) * 100, 100);
    const bateriaPercentage = bateria;

    // Normaliza a URL do avatar para dispositivos na mesma rede:
    // se vier com localhost/127.0.0.1, substitui pelo IP da máquina de desenvolvimento
    const fallbackAvatar = "https://cdn-icons-png.flaticon.com/512/3237/3237472.png";
    let avatarUrl = childData?.fotoPerfilUrl || fallbackAvatar;
    if (avatarUrl && (avatarUrl.includes('localhost') || avatarUrl.includes('127.0.0.1'))) {
        avatarUrl = avatarUrl
            .replace('http://localhost', 'http://192.168.0.217')
            .replace('http://127.0.0.1', 'http://192.168.0.217')
            .replace('https://localhost', 'http://192.168.0.217')
            .replace('https://127.0.0.1', 'http://192.168.0.217');
    }

    // Adiciona cache-buster quando houver URL remota para garantir atualização
    const cacheTag = encodeURIComponent(childData?.ultimaAtualizacao || Date.now().toString());
    const displayAvatarUrl = imageError
        ? fallbackAvatar
        : (avatarUrl === fallbackAvatar ? fallbackAvatar : `${avatarUrl}?t=${cacheTag}`);

    return (
        <View
            style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#0b2d4d",
                borderRadius: 40,
                padding: 12,
                margin: 12,
                shadowColor: "#000",
                shadowOpacity: 0.2,
                shadowRadius: 4,
                shadowOffset: { width: 0, height: 10 },
                ...(Platform.OS === "web" && {
                    boxShadow: "0px 2px 6px rgba(0,0,0,0.2)",
                }),
            }}
        >
            {/* Avatar */}
            <Image
                source={{ uri: displayAvatarUrl }}
                style={{ width: 50, height: 50, borderRadius: 25, marginRight: 10 }}
                resizeMode="cover"
                onError={() => setImageError(true)}
            />

            {/* Info */}
            <View style={{ flex: 1 }}>
                <Text style={{ color: "#fff", fontWeight: "bold", marginBottom: 8 }}>
                    {displayNameWithAge}
                </Text>

                {/* Primeira linha: Barra de tempo de uso + Info */}
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
                    <View
                        style={{
                            flex: 1,
                            height: 8,
                            backgroundColor: "#d9d9d9",
                            borderRadius: 4,
                            overflow: "hidden",
                            marginRight: 8,
                        }}
                    >
                        <View style={{ width: `${tempoPercentage}%`, height: "100%", backgroundColor: "#36a3d9" }} />
                    </View>
                    <Text style={{ color: "#fff", fontSize: 12, minWidth: 40, textAlign: "right" }}>
                        {formatTime(tempoUso)}
                    </Text>
                </View>

                {/* Segunda linha: Barra de bateria + Info */}
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <View
                        style={{
                            flex: 1,
                            height: 8,
                            backgroundColor: "#d9d9d9",
                            borderRadius: 4,
                            overflow: "hidden",
                            marginRight: 8,
                        }}
                    >
                        <View 
                            style={{ 
                                width: `${bateriaPercentage}%`, 
                                height: "100%", 
                                backgroundColor: bateria < 20 ? "#ff4444" : "#36a3d9" 
                            }} 
                        />
                    </View>
                    <Text 
                        style={{ 
                            color: bateria < 20 ? "red" : "#fff", 
                            fontSize: 12, 
                            minWidth: 40, 
                            textAlign: "right" 
                        }}
                    >
                        {bateria}%
                    </Text>
                </View>
            </View>
        </View>
    );
}
