import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export type FooterNavProps = {
  onHelp?: () => void;
  onInfo?: () => void;
  onSettings?: () => void;
};

export default function FooterNav({ onHelp, onInfo, onSettings }: FooterNavProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{
      position: 'absolute',
      bottom: Math.max(12, insets.bottom + 12),
      left: 20,
      right: 20,
      backgroundColor: '#003366',
      borderRadius: 25,
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingVertical: 12,
      paddingHorizontal: 20,
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    }}>
      <TouchableOpacity style={{ alignItems: 'center' }} onPress={onHelp}>
        <Ionicons name="help-circle-outline" size={24} color="#fff" />
        <Text style={{ color: '#fff', fontSize: 12, marginTop: 2 }}>Ajuda</Text>
      </TouchableOpacity>

      <TouchableOpacity style={{ alignItems: 'center' }} onPress={onInfo}>
        <Ionicons name="information-circle-outline" size={24} color="#fff" />
        <Text style={{ color: '#fff', fontSize: 12, marginTop: 2 }}>Info</Text>
      </TouchableOpacity>

      <TouchableOpacity style={{ alignItems: 'center' }} onPress={onSettings}>
        <Ionicons name="settings-outline" size={24} color="#fff" />
        <Text style={{ color: '#fff', fontSize: 12, marginTop: 2 }}>Config</Text>
      </TouchableOpacity>
    </View>
  );
}
