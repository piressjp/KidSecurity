import React, { useRef } from 'react';
import { Animated, View, TouchableOpacity, PanResponder } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type SOSButtonProps = {
  initialX: number;
  initialY: number;
  onPress?: () => void; // called when tapped (not dragged)
};

export default function SOSButton({ initialX, initialY, onPress }: SOSButtonProps) {
  const pan = useRef(new Animated.ValueXY({ x: initialX, y: initialY })).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2,
      onPanResponderGrant: () => {
        pan.setOffset({ x: (pan as any).x.__getValue(), y: (pan as any).y.__getValue() });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_, gesture) => {
        pan.flattenOffset();
        const moved = Math.abs(gesture.dx) + Math.abs(gesture.dy) > 6;
        if (!moved && onPress) onPress();
      },
    })
  ).current;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        {
          position: 'absolute',
          zIndex: 100,
          elevation: 8,
        },
        { transform: pan.getTranslateTransform() },
      ]}
    >
      <View
        style={{
          width: 70,
          height: 70,
          borderRadius: 35,
          backgroundColor: '#ef4444',
          justifyContent: 'center',
          alignItems: 'center',
          shadowColor: '#000',
          shadowOpacity: 0.25,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 2 },
        }}
      >
        <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
          <Ionicons name="notifications" size={34} color="#fff" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}
