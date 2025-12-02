import React, { useEffect, useState } from "react";
import { View, Text, Image, Platform, ActivityIndicator } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_ENDPOINTS, API_BASE_URL } from "../../../app/config/api";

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
    
    const bateria = childData?.bateriaNivel || 100;
    
    // Calcular porcentagens para as barras (exemplo: tempo de uso máximo 8h = 480min)
    const bateriaPercentage = bateria;

    // Normaliza a URL do avatar removendo dependência de IP fixo
    const fallbackAvatar = "https://cdn-icons-png.flaticon.com/512/3237/3237472.png";
    const apiHostBase = API_BASE_URL.replace(/\/api$/, "");
    let avatarUrl = childData?.fotoPerfilUrl || fallbackAvatar;
    if (avatarUrl && (avatarUrl.includes('localhost') || avatarUrl.includes('127.0.0.1'))) {
        avatarUrl = avatarUrl.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, apiHostBase);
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

                {/* Barra de bateria + ícone e porcentagem */}
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', width: 140 }}>
                        <Ionicons name={bateria >= 80 ? 'battery-full' : (bateria >= 40 ? 'battery-half' : 'battery-dead')} size={16} color="#fff" style={{ marginRight: 8 }} />
                        <Text style={{ color: "#fff", fontSize: 13 }}>Bateria</Text>
                    </View>
                    <View
                        style={{
                            flex: 1,
                            height: 8,
                            backgroundColor: "#d9d9d9",
                            borderRadius: 4,
                            overflow: "hidden",
                            marginRight: 8,
                        }}
                        accessibilityLabel={`Nível de bateria: ${bateria}%`}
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
                            color: bateria < 20 ? "#ff4444" : "#fff", 
                            fontSize: 12, 
                            minWidth: 50, 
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
