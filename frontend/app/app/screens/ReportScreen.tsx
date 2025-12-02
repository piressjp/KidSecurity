// import React, { useEffect, useMemo, useState } from 'react';
// import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
// import { useNavigation, useRoute } from '@react-navigation/native';
// import { Ionicons } from '@expo/vector-icons';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { API_ENDPOINTS } from '../../config/api';
// import { RootStackParamList } from '../types';
// import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

// interface AppUsageItem {
//   appPackage: string;
//   minutes: number;
//   limitMinutes: number | null;
// }

// export default function ReportScreen() {
//   const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
//   const route = useRoute<any>();
//   const [loading, setLoading] = useState(true);
//   const [apps, setApps] = useState<AppUsageItem[]>([]);
//   const [total, setTotal] = useState(0);
//   const [isParent, setIsParent] = useState<boolean>(false);
//   const [childId, setChildId] = useState<number | null>(null);
//   const [editing, setEditing] = useState<Record<string, string>>({});

//   useEffect(() => {
//     (async () => {
//       const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
//       if (!authRaw) return;
//       const auth = JSON.parse(authRaw) as { userId: number; token?: string; accountType?: string };
//       const isResp = auth.accountType === 'responsavel';
//       setIsParent(isResp);

//       let targetChildId: number | null = null;
//       if (isResp) {
//         // Parent view: prefer selected child from storage or route param
//         const selectedChildRaw = await AsyncStorage.getItem('@kidsecurity:selectedChild');
//         if (route.params?.childId) targetChildId = route.params.childId;
//         else if (selectedChildRaw) targetChildId = JSON.parse(selectedChildRaw)?.id ?? null;
//       } else {
//         // Child view: own id
//         targetChildId = auth.userId;
//       }
//       setChildId(targetChildId);

//       if (!targetChildId) {
//         Alert.alert('Atenção', 'Selecione um filho em Acessar conta para ver o relatório.');
//         setLoading(false);
//         return;
//       }

//       try {
//         setLoading(true);
//         const res = await fetch(API_ENDPOINTS.APP_USAGE_TODAY(targetChildId), {
//           headers: { Authorization: `Bearer ${auth.token}` },
//         });
//         if (!res.ok) throw new Error('Falha ao carregar relatório');
//         const data = await res.json();
//         setApps(data.apps || []);
//         setTotal(data.totalMinutes || 0);
//       } catch (e) {
//         console.warn(e);
//         Alert.alert('Erro', 'Não foi possível carregar o relatório.');
//       } finally {
//         setLoading(false);
//       }
//     })();
//   }, []);

//   const maxMinutes = useMemo(() => Math.max(30, ...apps.map(a => a.minutes)), [apps]);

//   const handleSaveLimits = async () => {
//     if (!isParent || !childId) return;
//     try {
//       const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
//       if (!authRaw) return;
//       const auth = JSON.parse(authRaw) as { token?: string };

//       const payload = Object.entries(editing).map(([appPackage, value]) => ({
//         appPackage,
//         dailyLimitMinutes: value.trim() === '' ? null : Number(value),
//       }));

//       const resp = await fetch(API_ENDPOINTS.APP_USAGE_UPDATE_LIMITS(childId), {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
//         body: JSON.stringify(payload),
//       });
//       if (!resp.ok) throw new Error('Falha ao salvar limites');
//       Alert.alert('Sucesso', 'Limites atualizados.');
//       setEditing({});
//       // reload
//       const res = await fetch(API_ENDPOINTS.APP_USAGE_TODAY(childId), { headers: { Authorization: `Bearer ${auth.token}` } });
//       if (res.ok) {
//         const data = await res.json();
//         setApps(data.apps || []);
//         setTotal(data.totalMinutes || 0);
//       }
//     } catch (e) {
//       console.error(e);
//       Alert.alert('Erro', 'Não foi possível salvar os limites.');
//     }
//   };

//   if (loading) {
//     return (
//       <View style={{ flex: 1, backgroundColor: '#003366', justifyContent: 'center', alignItems: 'center' }}>
//         <ActivityIndicator color="#fff" size="large" />
//       </View>
//     );
//   }

//   return (
//     <View style={{ flex: 1, backgroundColor: '#003366' }}>
//       {/* Header inline for this screen */}
//       <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: 50, paddingHorizontal: 15, paddingBottom: 10, backgroundColor: '#003366' }}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Ionicons name="arrow-back-circle-outline" size={34} color="#fff" />
//         </TouchableOpacity>
//         <View style={{ marginLeft: 12 }}>
//           <Text style={{ color: '#2ecc71', fontSize: 12, fontWeight: '700' }}>RELATÓRIO</Text>
//           <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700' }}>Uso de aplicativos (Hoje)</Text>
//         </View>
//       </View>

//       <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
//         {/* Total */}
//         <View style={{ backgroundColor: '#0b2d4d', borderRadius: 12, padding: 16, marginBottom: 16 }}>
//           <Text style={{ color: '#9CA3AF', fontSize: 12 }}>Tempo total</Text>
//           <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800' }}>{total} min</Text>
//         </View>

//         {/* List per app with simple bars */}
//         {apps.map((item) => {
//           const widthPct = Math.min(100, Math.round((item.minutes / maxMinutes) * 100));
//           const edited = editing[item.appPackage];
//           return (
//             <View key={item.appPackage} style={{ backgroundColor: '#0b2d4d', borderRadius: 12, padding: 12, marginBottom: 12 }}>
//               <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
//                 <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>{item.appPackage}</Text>
//                 <Text style={{ color: '#2ecc71', fontSize: 14, fontWeight: '600' }}>{item.minutes} min</Text>
//               </View>
//               <View style={{ height: 10, backgroundColor: '#163a5a', borderRadius: 6, overflow: 'hidden', marginBottom: 10 }}>
//                 <View style={{ width: `${widthPct}%`, height: '100%', backgroundColor: '#2ecc71' }} />
//               </View>

//               {/* Limit control (parent only) */}
//               <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
//                 <Text style={{ color: '#9CA3AF', fontSize: 12 }}>
//                   Limite diário: {item.limitMinutes == null ? 'Ilimitado' : `${item.limitMinutes} min`}
//                 </Text>
//                 {isParent && (
//                   <View style={{ flexDirection: 'row', alignItems: 'center' }}>
//                     <TextInput
//                       placeholder={item.limitMinutes == null ? 'Ilimitado' : String(item.limitMinutes)}
//                       placeholderTextColor="#9CA3AF"
//                       keyboardType="numeric"
//                       value={edited ?? ''}
//                       onChangeText={(t) => setEditing(prev => ({ ...prev, [item.appPackage]: t }))}
//                       style={{ minWidth: 70, backgroundColor: '#163a5a', color: '#fff', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, marginRight: 8 }}
//                     />
//                     <TouchableOpacity onPress={() => setEditing(prev => ({ ...prev, [item.appPackage]: '' }))}>
//                       <Text style={{ color: '#fff', fontSize: 12 }}>Ilimitado</Text>
//                     </TouchableOpacity>
//                   </View>
//                 )}
//               </View>
//             </View>
//           );
//         })}

//         {isParent && (
//           <TouchableOpacity onPress={handleSaveLimits} style={{ backgroundColor: '#2ecc71', paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginTop: 8 }}>
//             <Text style={{ color: '#003366', fontSize: 16, fontWeight: '800' }}>Salvar limites</Text>
//           </TouchableOpacity>
//         )}
//       </ScrollView>
//     </View>
//   );
// }
