import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function RegisterChildScreen() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [birth, setBirth] = useState(''); // dd/mm/aaaa
  const [gender, setGender] = useState<'Masculino' | 'Feminino' | 'Outro' | ''>('');
  const [showGender, setShowGender] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  function handleNext() {
    if (!name || !birth || !gender || !password || !confirm) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Atenção', 'As senhas não coincidem.');
      return;
    }
    // TODO: integrar com backend (cadastro do filho)
    Alert.alert('Sucesso', 'Dados do filho(a) prontos para o próximo passo.');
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
        onPress={() => router.push('/screens/LoginScreen?accountType=filho')}
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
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
              onChangeText={setBirth}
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

          {/* Senha */}
          <TextInput
            placeholder="Digite sua senha"
            placeholderTextColor="#666"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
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
            style={{
              alignSelf: 'flex-end',
              marginRight: '5%',
              backgroundColor: '#3ED0D0',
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
