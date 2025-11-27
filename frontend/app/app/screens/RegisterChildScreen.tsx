import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { API_ENDPOINTS } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function RegisterChildScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [name, setName] = useState('');
  const [birth, setBirth] = useState(''); // dd/mm/aaaa
  const [gender, setGender] = useState<'Masculino' | 'Feminino' | 'Outro' | ''>('');
  const [showGender, setShowGender] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  // Formata data automaticamente enquanto digita
  const handleBirthChange = (text: string) => {
    // Remove tudo que não for número
    const cleaned = text.replace(/\D/g, '');

    // Aplica a máscara dd/mm/aaaa
    let formatted = cleaned;
    if (cleaned.length >= 2) {
      formatted = cleaned.slice(0, 2) + '/' + cleaned.slice(2);
    }
    if (cleaned.length >= 4) {
      formatted = cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4) + '/' + cleaned.slice(4, 8);
    }

    setBirth(formatted);
  };

  async function handleNext() {
    if (!name || !birth || !gender || !email || !password || !confirm) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Atenção', 'As senhas não coincidem.');
      return;
    }

    // Validar formato da data
    const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    const match = birth.match(dateRegex);
    if (!match) {
      Alert.alert('Atenção', 'Data de nascimento inválida. Use o formato dd/mm/aaaa.');
      return;
    }

    // Validar valores da data
    const [, day, month, year] = match;
    const dayNum = parseInt(day, 10);
    const monthNum = parseInt(month, 10);
    const yearNum = parseInt(year, 10);

    if (monthNum < 1 || monthNum > 12) {
      Alert.alert('Atenção', 'Mês inválido. Use valores entre 01 e 12.');
      return;
    }
    if (dayNum < 1 || dayNum > 31) {
      Alert.alert('Atenção', 'Dia inválido. Use valores entre 01 e 31.');
      return;
    }
    if (yearNum < 1900 || yearNum > new Date().getFullYear()) {
      Alert.alert('Atenção', 'Ano inválido.');
      return;
    }

    // Converter para formato ISO (yyyy-mm-dd)
    const isoDate = `${year}-${month}-${day}`;

    setLoading(true);
    try {
      const res = await fetch(API_ENDPOINTS.REGISTER, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Nome: name,
          Email: email,
          Senha: password,
          AccountType: "filho",
          DataNascimento: isoDate
        }),
      });

      if (res.status === 201 || res.ok) {
        const data = await res.json();
        console.log("Child registered", data);
        // Salva os dados completos do filho para uso na tela inicial
        await AsyncStorage.setItem('@kidsecurity:auth', JSON.stringify(data));
        // Fluxo do FILHO: ao cadastrar, segue imediatamente para vinculação de código
        navigation.replace('ChildLinkCodeScreen', { childId: data.id });
      } else {
        const err = await res.json().catch(() => ({}));
        Alert.alert("Erro", err?.message || "Falha ao cadastrar filho.");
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
          transform: [{ rotate: '6deg' }],
        }}
      />

      {/* Botão voltar */}
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Voltar"
        onPress={() => navigation.navigate('Login', { accountType: 'filho' })}
        style={{
          position: 'absolute',
          top: 40,
          left: 20,
          width: 36,
          height: 36,
          borderRadius: 18,
          //backgroundColor: '#FFFFFF',
          borderWidth: 2,
          borderColor: '#0A3D4E',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
        }}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="arrow-back" size={20} color="#0A3D4E" />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        {/* Header */}
        <View style={{ alignItems: 'center', marginTop: 60 }}>
          <Image
            source={require('../../assets/logo-kidsecurity.png')}
            style={{ width: 160, height: 160, marginBottom: 12 }}
            resizeMode="contain"
          />
          <Text style={{ fontSize: 35, fontWeight: '800', color: '#000', marginBottom: 8 }}>
            Cadastre seu filho(a)
          </Text>
          <Text style={{ fontSize: 15, fontWeight: '700', color: '#000', marginBottom: 16 }}>
            Preencha os dados do seu filho(a):
          </Text>
        </View>

        {/* Inputs */}
        <View style={{ alignItems: 'center' }}>
          {/* Nome completo */}
          <TextInput
            placeholder="Digite seu nome completo"
            placeholderTextColor="#666"
            value={name}
            onChangeText={setName}
            style={{
              width: '90%',
              backgroundColor: '#fff',
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 20,
              marginBottom: 12,
              fontSize: 14,
              color: '#000',
              elevation: 3,
            }}
          />

          {/* Data de nascimento */}
          <View
            style={{
              width: '90%',
              backgroundColor: '#fff',
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 8,
              marginBottom: 12,
              flexDirection: 'row',
              alignItems: 'center',
              elevation: 3,
            }}
          >
            <Ionicons name="calendar-outline" size={18} color="#0A3D4E" style={{ marginHorizontal: 6 }} />
            <TextInput
              placeholder="dd/mm/aaaa"
              placeholderTextColor="#666"
              keyboardType="number-pad"
              value={birth}
              onChangeText={handleBirthChange}
              maxLength={10}
              style={{ flex: 1, paddingVertical: 6, color: '#000' }}
            />
          </View>

          {/* Gênero - dropdown simples */}
          <View style={{ width: '90%', marginBottom: 12 }}>
            <TouchableOpacity
              onPress={() => setShowGender((s) => !s)}
              style={{
                backgroundColor: '#fff',
                borderRadius: 20,
                paddingVertical: 12,
                paddingHorizontal: 16,
                elevation: 3,
              }}
            >
              <Text style={{ color: '#000' }}>{gender || 'Informe o gênero'}</Text>
            </TouchableOpacity>

            {showGender && (
              <View
                style={{
                  backgroundColor: '#fff',
                  borderRadius: 12,
                  marginTop: 6,
                  overflow: 'hidden',
                  elevation: 3,
                }}
              >
                {(['Masculino', 'Feminino', 'Outro'] as const).map((g) => (
                  <TouchableOpacity
                    key={g}
                    onPress={() => {
                      setGender(g);
                      setShowGender(false);
                    }}
                    style={{ paddingVertical: 10, paddingHorizontal: 16 }}
                  >
                    <Text style={{ color: '#000' }}>{g}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Email */}
          <TextInput
            placeholder="Digite seu e-mail"
            placeholderTextColor="#666"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            style={{
              width: '90%',
              backgroundColor: '#fff',
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 20,
              marginBottom: 12,
              fontSize: 14,
              color: '#000',
              elevation: 3,
            }}
          />

          {/* Senha */}
          <TextInput
            placeholder="Digite sua senha"
            placeholderTextColor="#666"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            autoCorrect={false}
            autoCapitalize="none"
            autoComplete="off"
            textContentType="oneTimeCode"
            onFocus={() => setPassword("")}
            style={{
              width: '90%',
              backgroundColor: '#fff',
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 20,
              marginBottom: 12,
              fontSize: 14,
              color: '#000',
              elevation: 3,
            }}
          />

          {/* Confirmar senha */}
          <TextInput
            placeholder="Confirme sua senha"
            placeholderTextColor="#666"
            secureTextEntry
            value={confirm}
            onChangeText={setConfirm}
            autoCorrect={false}
            autoCapitalize="none"
            autoComplete="off"
            textContentType="oneTimeCode"
            onFocus={() => setConfirm("")}
            style={{
              width: '90%',
              backgroundColor: '#fff',
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 20,
              marginBottom: 20,
              fontSize: 14,
              color: '#000',
              elevation: 3,
            }}
          />

          {/* Botão seguir */}
          <TouchableOpacity
            onPress={handleNext}
            disabled={loading}
            style={{
              alignSelf: 'flex-end',
              marginRight: '5%',
              backgroundColor: loading ? '#97C1C2' : '#3ED0D0',
              paddingVertical: 12,
              paddingHorizontal: 20,
              borderRadius: 20,
              elevation: 3,
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '700' }}>Seguinte</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
