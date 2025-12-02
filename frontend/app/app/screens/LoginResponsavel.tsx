import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useNavigation } from '@react-navigation/native';

// Wrapper para manter a rota /screens/LoginResponsavel funcionando,
// redirecionando para a tela de login genérica com accountType=responsavel
export default function LoginResponsavel() {
	const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
	useEffect(() => {
		navigation.replace('Login', { accountType: 'responsavel' });
	}, [navigation]);

	return (
		<View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#C7E3E0' }}>
			<ActivityIndicator size="large" color="#0A3D4E" />
		</View>
	);
}

