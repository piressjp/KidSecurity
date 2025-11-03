import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';

// Wrapper para manter a rota /screens/LoginResponsavel funcionando,
// redirecionando para a tela de login genérica com accountType=responsavel
export default function LoginResponsavel() {
	const router = useRouter();
	useEffect(() => {
		router.replace('/screens/LoginScreen?accountType=responsavel');
	}, [router]);

	return (
		<View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#C7E3E0' }}>
			<ActivityIndicator size="large" color="#0A3D4E" />
		</View>
	);
}

