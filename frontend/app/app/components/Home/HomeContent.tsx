import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FilhoScreenType, ResponsavelScreenType } from '../../types/screens';

type HomeContentProps = {
  setActiveScreen: (screen: FilhoScreenType | ResponsavelScreenType) => void;
  screenOptions: Array<{
    id: FilhoScreenType | ResponsavelScreenType;
    title: string;
    description: string;
  }>;
};

export function HomeContent({ setActiveScreen, screenOptions }: HomeContentProps) {
  return (
    <View style={styles.container}>
      {screenOptions.map((option) => (
        <TouchableOpacity
          key={option.id}
          style={styles.card}
          onPress={() => setActiveScreen(option.id)}
        >
          <Text style={styles.cardTitle}>{option.title}</Text>
          <Text style={styles.cardDescription}>{option.description}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#003366',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#666',
  },
});