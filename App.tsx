// App.tsx
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import HomeScreen from './app/(tabs)/FirstList';
import Screen2 from "./app/screens/HomeScreen";
// import Screen3 from "./screens/Screen3";
// import ModalScreen from "./screens/modal";

const Stack = createNativeStackNavigator();

export default function App() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <NavigationContainer>
                <Stack.Navigator
                    screenOptions={{
                        gestureEnabled: true,          // 开启返回手势
                        gestureDirection: 'horizontal', // 水平划动返回
                        fullScreenGestureEnabled: true,   // [表情]关闭全屏手势
                        gestureResponseDistance: {
                            end: 900,
                        },
                    }}
                >
                    <Stack.Screen name="Home" component={HomeScreen} />
                    <Stack.Screen name="Screen2" component={Screen2} />
                </Stack.Navigator>
            </NavigationContainer>
        </GestureHandlerRootView>
    );
}