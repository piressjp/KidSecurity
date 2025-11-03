import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';

// Wrapper para manter a rota /screens/LoginFilho funcionando,
// redirecionando para a tela de login genérica com accountType=filho
export default function LoginFilho() {
	const router = useRouter();
	useEffect(() => {
		router.replace('/screens/LoginScreen?accountType=filho');
	}, [router]);

	return (
		<View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#C7E3E0' }}>
			<ActivityIndicator size="large" color="#0A3D4E" />
		</View>
	);
}

