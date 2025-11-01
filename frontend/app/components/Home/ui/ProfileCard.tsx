import React from "react";
import { View, Text, Image, Platform } from "react-native";

export default function ProfileCard() {
    return (
        <View
            style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#0b2d4d",
                borderRadius: 40,
                padding: 12,
                margin: 12,
                shadowColor: "#000",
                shadowOpacity: 0.2,
                shadowRadius: 4,
                shadowOffset: { width: 0, height: 10 },
                ...(Platform.OS === "web" && {
                    boxShadow: "0px 2px 6px rgba(0,0,0,0.2)",
                }),
            }}
        >
            {/* Avatar */}
            <Image
                source={{ uri: "https://cdn-icons-png.flaticon.com/512/3237/3237472.png" }}
                style={{ width: 50, height: 50, marginRight: 10 }}
                resizeMode="contain"
            />

            {/* Info */}
            <View style={{ flex: 1 }}>
                <Text style={{ color: "#fff", fontWeight: "bold", marginBottom: 8 }}>
                    Cleytinho Junior | 11 anos
                </Text>

                {/* Barra principal */}
                <View
                    style={{
                        height: 8,
                        backgroundColor: "#d9d9d9",
                        borderRadius: 4,
                        overflow: "hidden",
                    }}
                >
                    <View style={{ width: "70%", height: "100%", backgroundColor: "#36a3d9" }} />
                </View>

                {/* Barra secundária */}
                <View
                    style={{
                        height: 8,
                        backgroundColor: "#d9d9d9",
                        borderRadius: 4,
                        overflow: "hidden",
                        marginTop: 4,
                    }}
                >
                    <View style={{ width: "40%", height: "100%", backgroundColor: "#36a3d9" }} />
                </View>
            </View>

            {/* Info lateral */}
            <View style={{ justifyContent: "center", alignItems: "flex-end", marginLeft: 10 }}>
                <Text style={{ color: "#fff", fontSize: 12 }}>5:16h</Text>
                <Text style={{ color: "red", fontSize: 12 }}>20%</Text>
            </View>
        </View>
    );
}
