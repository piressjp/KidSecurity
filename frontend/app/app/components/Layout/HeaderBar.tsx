import React from 'react';
import { View, TouchableOpacity, Text, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type HeaderBarProps = {
  titleBadge: string;
  onToggleDrawer?: () => void;
  onLogout?: () => void;
  rightExtras?: React.ReactNode;
};

export default function HeaderBar({ titleBadge, onToggleDrawer, onLogout, rightExtras }: HeaderBarProps) {
  return (
    <View style={{ backgroundColor: '#003366', flexDirection: 'row', justifyContent: 'space-between', padding: 15, alignItems: 'center', position: 'relative', top: Platform.OS === 'ios' ? 0 : 0 }}>
      <TouchableOpacity onPress={onToggleDrawer}>
        <Ionicons name="list-circle-outline" size={38} color="#fff" />
      </TouchableOpacity>
      <View style={{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }}>
        <View style={{ backgroundColor: '#2ecc71', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 }}>
          <Text style={{ color: '#003366', fontSize: 10, fontWeight: '600' }}>{titleBadge}</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {rightExtras}
        {onLogout && (
          <TouchableOpacity onPress={onLogout}>
            <Ionicons name="log-out-outline" size={35} color="#fff" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
