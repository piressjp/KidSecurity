import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function LinkAccountScreen() {
  const router = useRouter();

  const handleGenerateCode = () => {
    // Ação para gerar código
    console.log('Gerar código pressionado');
  };

  return (
    <View style={styles.container}>
      {/* Botão Voltar */}
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Voltar"
        style={styles.backButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        onPress={() => router.push('/screens/AccessAccountScreen')}
      >
        <Ionicons name="arrow-back" size={20} color="#0A3D4E" />
      </TouchableOpacity>

      {/* Logo */}
      <View style={styles.logoContainer}>
        <Image source={require('../../assets/logo-kidsecurity.png')} style={styles.logo} />
      </View>

      {/* Título */}
      <Text style={styles.title}>Vincular conta</Text>

      {/* Frase em negrito */}
      <Text style={styles.boldText}>Conecte uma conta ao seu perfil:</Text>

      {/* Subtítulo */}
      <Text style={styles.subtitle}>
        Para monitorar o dispositivos do seu filho, é{'\n'}
        necessario gerar um codigo de vinculação que{'\n'}
        conecte o aparelho dele ao seu perfil. Só assim{'\n'}
        você poderá acompanhar o uso e a localizção{'\n'}
        com segurança.
      </Text>

      {/* Botão Gerar Código */}
      <TouchableOpacity style={styles.sendButton} onPress={handleGenerateCode}>
        <Text style={styles.sendButtonText}>Gerar código</Text>
      </TouchableOpacity>

      {/* Ondas decorativas */}
      <View style={styles.waveContainer}>
        <View style={[styles.wave, styles.wave1]} />
        <View style={[styles.wave, styles.wave2]} />
        <View style={[styles.wave, styles.wave3]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ceececff',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 60,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#0A3D4E',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0,
    elevation: 0,
    zIndex: 10,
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
    fontSize: 45,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#222',
  },
  boldText: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#222',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 80,
    color: '#444',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 30,
  },
  sendButton: {
    backgroundColor: '#22d3ee',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 40,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  sendButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  waveContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 200,
    overflow: 'hidden',
  },
  wave: {
    position: 'absolute',
    width: '100%',
    height: 200,
    borderTopLeftRadius: 200,
    borderTopRightRadius: 200,
  },
  wave1: {
    backgroundColor: '#a7d8de',
    bottom: -50,
    left: -50,
    right: 0,
    opacity: 0.5,
  },
  wave2: {
    backgroundColor: '#6db3c3',
    bottom: -80,
    left: 0,
    right: -50,
    opacity: 0.6,
  },
  wave3: {
    backgroundColor: '#2d5a6b',
    bottom: -120,
    left: -30,
    right: 0,
    opacity: 0.7,
  },
});
