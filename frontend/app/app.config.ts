import 'dotenv/config';

// Dynamic Expo configuration with injected secrets and EAS project metadata
// Add any extra fields you already rely on below (e.g., API base URL, feature flags)
// GOOGLE_MAPS_API_KEY should be provided via EAS secret or local .env for development builds.

const PROJECT_ID = '865ad90f-11da-4695-ab94-c6880569323a';

export default () => {
	const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY || '';
	return {
		expo: {
			name: 'KidSecurity',
			slug: 'app', // match EAS project slug to avoid mismatch error
			owner: 'joaopaulo004',
			version: '1.0.0',
			orientation: 'portrait',
			icon: './assets/images/icon.png',
			scheme: 'kidsecurity',
			userInterfaceStyle: 'automatic',
			splash: {
				image: './assets/images/splash-icon.png',
				resizeMode: 'contain',
				backgroundColor: '#003366'
			},
			android: {
				package: 'com.kidsecurity.app',
				adaptiveIcon: {
					foregroundImage: './assets/images/adaptive-icon.png',
					backgroundColor: '#FFFFFF'
				},
				config: {
					googleMaps: {
						apiKey: googleMapsApiKey
					}
				}
			},
			ios: {
				supportsTablet: true
			},
			extra: {
				eas: {
					projectId: PROJECT_ID
				},
				// Expose API base URL at runtime (override in build env). Default to localhost for dev.
				EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5165/api'
			},
			plugins: [
				'expo-notifications',
				'./plugins/with-android-cleartext'
			],
		}
	};
};

