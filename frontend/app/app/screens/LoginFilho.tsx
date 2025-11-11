import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { RootStackParamList } from '../types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

// Wrapper para manter a rota /screens/LoginFilho funcionando,
// redirecionando para a tela de login genérica com accountType=filho
export default function LoginFilho() {
	const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
	useEffect(() => {
		navigation.replace('Login', { accountType: 'filho' });
	}, [navigation]);

	return (
		<View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#C7E3E0' }}>
			<ActivityIndicator size="large" color="#0A3D4E" />
		</View>
	);
}

