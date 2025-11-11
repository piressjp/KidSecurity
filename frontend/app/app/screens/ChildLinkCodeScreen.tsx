import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { API_ENDPOINTS } from '../../config/api';

export default function ChildLinkCodeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute();
  const params = (route.params as any) || {};
  
  // Recebe os dados do cadastro anterior
  const { childId } = params;
  
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  // Guarda: se não houver childId, alertar e voltar
  useEffect(() => {
    if (!childId) {
      Alert.alert(
        'Atenção',
        'Identificador da conta da criança não encontrado. Volte e refaça o cadastro.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }
  }, [childId, navigation]);

  async function handleValidateCode() {
    if (!code || code.trim().length !== 6) {
      Alert.alert('Atenção', 'Digite o código de 6 caracteres fornecido pelo responsável.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(API_ENDPOINTS.LINK_VALIDATE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Code: code.toUpperCase(),
          ChildId: parseInt(childId as string)
        }),
      });

      if (res.ok) {
        const data = await res.json();
        Alert.alert(
          "Sucesso! 🎉",
          `Conta vinculada com sucesso ao responsável ${data.responsavel.Nome}!`,
          [{
            text: "OK",
            onPress: () => navigation.reset({ index: 0, routes: [{ name: 'HomeFilho' }] })
          }]
        );
      } else {
        const err = await res.json().catch(() => ({}));
        Alert.alert("Erro", err?.message || "Código inválido ou expirado.");
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Erro", "Não foi possível conectar ao servidor.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#C7E3E0' }}>
      {/* Shapes de fundo */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          width: '110%',
          height: '34%',
          backgroundColor: '#E0F2F1',
          borderBottomRightRadius: 300,
          transform: [{ rotate: '-2deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          width: '130%',
          height: '36%',
          backgroundColor: '#97C1C2',
          borderTopLeftRadius: 300,
          transform: [{ rotate: '2deg' }],
        }}
      />

      {/* Conteúdo */}
      <View style={{ flex: 1, paddingHorizontal: 32, paddingTop: 60, zIndex: 1 }}>
        {/* Botão voltar */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ alignSelf: 'flex-start', marginBottom: 20 }}
        >
          <Ionicons name="arrow-back" size={28} color="#2E7D7A" />
        </TouchableOpacity>

        {/* Logo */}
        <View style={{ alignItems: 'center', marginBottom: 30 }}>
          <View
            style={{
              width: 100,
              height: 100,
              borderRadius: 50,
              backgroundColor: '#2E7D7A',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Ionicons name="shield-checkmark" size={50} color="#fff" />
          </View>
        </View>

        {/* Título */}
        <Text
          style={{
            fontSize: 28,
            fontWeight: 'bold',
            color: '#2E7D7A',
            textAlign: 'center',
            marginBottom: 10,
          }}
        >
          Vincular Conta
        </Text>

        <Text
          style={{
            fontSize: 16,
            color: '#555',
            textAlign: 'center',
            marginBottom: 40,
            paddingHorizontal: 20,
          }}
        >
          Digite o código de 6 caracteres que o responsável gerou para você
        </Text>

        {/* Campo de código */}
        <View
          style={{
            backgroundColor: '#fff',
            borderRadius: 15,
            paddingHorizontal: 20,
            paddingVertical: 18,
            marginBottom: 30,
            shadowColor: '#000',
            shadowOpacity: 0.1,
            shadowRadius: 5,
            elevation: 3,
          }}
        >
          <TextInput
            placeholder="Código (ex: ABC123)"
            placeholderTextColor="#999"
            value={code}
            onChangeText={(text) => setCode(text.toUpperCase())}
            maxLength={6}
            autoCapitalize="characters"
            style={{
              fontSize: 18,
              color: '#333',
              fontWeight: '600',
              textAlign: 'center',
              letterSpacing: 4,
            }}
          />
        </View>

        {/* Informação */}
        <View
          style={{
            backgroundColor: '#E8F5E9',
            borderRadius: 12,
            padding: 16,
            marginBottom: 30,
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <Ionicons name="information-circle" size={24} color="#2E7D32" style={{ marginRight: 12 }} />
          <Text style={{ flex: 1, fontSize: 14, color: '#2E7D32' }}>
            O código tem validade de 30 minutos e só pode ser usado uma vez
          </Text>
        </View>

        {/* Botão validar */}
        <TouchableOpacity
          onPress={handleValidateCode}
          disabled={loading}
          style={{
            backgroundColor: loading ? '#97C1C2' : '#2E7D7A',
            paddingVertical: 16,
            borderRadius: 50,
            alignItems: 'center',
            shadowColor: '#000',
            shadowOpacity: 0.2,
            shadowRadius: 5,
            elevation: 5,
          }}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: 'bold' }}>
              Validar Código
            </Text>
          )}
        </TouchableOpacity>

        {/* Texto de ajuda */}
        <Text
          style={{
            textAlign: 'center',
            color: '#666',
            fontSize: 14,
            marginTop: 30,
          }}
        >
          Não recebeu o código?{'\n'}
          Peça ao responsável para gerar um novo
        </Text>
      </View>
    </SafeAreaView>
  );
}
