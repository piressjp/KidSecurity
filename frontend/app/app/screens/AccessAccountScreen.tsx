import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../../config/api';
import { RootStackParamList } from '../types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

export default function AccessAccountScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  type Child = { id: number; nome: string; email: string };
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
        if (!authRaw) {
          navigation.replace('LoginResponsavel');
          return;
        }
        const auth = JSON.parse(authRaw) as { token?: string; userId: number; accountType?: string };
        const storageKey = `@kidsecurity:children:${auth.userId}`;

        // Primeiro: tenta carregar do cache para exibir algo rápido
        const cached = await AsyncStorage.getItem(storageKey);
        if (cached) {
          try {
            const parsed = JSON.parse(cached) as Child[];
            setChildren(parsed);
          } catch {}
        }

        // Depois: busca do backend para atualizar
        const res = await fetch(API_ENDPOINTS.LINK_CHILDREN(auth.userId), {
          headers: {
            'Content-Type': 'application/json',
            ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          },
        });

        if (res.ok) {
          const data = await res.json();
          // data esperado: Array<{ id, nome, email }>
          setChildren(data);
          await AsyncStorage.setItem(storageKey, JSON.stringify(data));
        } else {
          const err = await res.json().catch(() => ({}));
          console.warn('Falha ao buscar filhos:', err?.message || res.statusText);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [navigation]);
  return (
    <View style={styles.container}>
      {/* Botão Voltar */}
      {/* <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Voltar"
        style={styles.backButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        onPress={() => navigation.navigate('LoginResponsavel')}
      >
        <Ionicons name="arrow-back" size={20} color="#0A3D4E" />
      </TouchableOpacity> */}
      {/* Logo */}
      <View style={styles.logoContainer}>
        <Image source={require('../../assets/logo-kidsecurity.png')} style={styles.logo} />
      </View>
      {/* Título */}
      <Text style={styles.title}>Acessar conta</Text>
      {/* Subtítulo */}
      <Text style={styles.subtitle}>Escolha uma conta:</Text>
      {/* Área central: lista de contas ou estado vazio */}
      <View style={styles.centerArea}>
        {loading ? (
          <ActivityIndicator color="#0D9488" />
        ) : children.length === 0 ? (
          <Text style={styles.emptyText}>Nenhuma conta conectada</Text>
        ) : (
          <View style={styles.buttonList}>
            {children.map((c) => (
              <AccountButton
                key={c.id}
                name={c.nome || c.email}
                iconName="person-circle"
                onPress={async () => {
                  try {
                    await AsyncStorage.setItem('@kidsecurity:selectedChild', JSON.stringify(c));
                    navigation.navigate('HomeResponsavel');
                  } catch (e) {
                    console.error(e);
                    Alert.alert('Erro', 'Não foi possível selecionar a conta.');
                  }
                }}
              />
            ))}
          </View>
        )}
      </View>

      {/* Rodapé com botão fixado na parte de baixo */}
      <View style={styles.footer}>
        <AddAccountButton onPress={() => navigation.navigate('LinkAccount')} />
      </View>
    </View>
  );
}

function AccountButton({ name, iconName, iconColor, onPress }: { name: string; iconName: keyof typeof Ionicons.glyphMap; iconColor?: string; onPress?: () => void }) {
  return (
    <TouchableOpacity style={styles.accountButton} onPress={onPress}>
      <Ionicons name={iconName} size={28} color={iconColor ?? '#0D9488'} style={{ marginRight: 12 }} />
      <Text style={styles.accountName}>{name}</Text>
    </TouchableOpacity>
  );
}

function AddAccountButton({ onPress }: { onPress?: () => void }) {
  return (
    <TouchableOpacity style={styles.addButton} onPress={onPress}>
      <Text style={styles.addButtonText}>+ Adicione uma conta</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ceececff',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 60,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logo: {
    width: 160,
    height: 160,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#222',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 20,
    color: '#222',
  },
  centerArea: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonList: {
    width: '90%',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#444',
  },
  accountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  accountIcon: {
    width: 28,
    height: 28,
    marginRight: 12,
  },
  accountName: {
    fontSize: 16,
    color: '#222',
    fontWeight: '500',
  },
  addButton: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  addButtonText: {
    fontSize: 16,
    color: '#222',
    fontWeight: '500',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    //backgroundColor: '#faf3f3ff',
    borderWidth: 2,
    borderColor: '#0A3D4E',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0,
    elevation: 0,
  },
});
