// App.tsx
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { Animated, Dimensions } from "react-native";
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import HomeScreen from './app/(tabs)/FirstList';
import Screen2 from "./app/screens/HomeScreen";
import Screen3 from "./app/screens/Screnn3";

const Stack = createNativeStackNavigator();
const screenWidth = Dimensions.get('window').width;
console.log(screenWidth);
const translateX = new Animated.Value(0);

// global.$scale = scale;
// global.$vscale = verticalScale;
// global.$mscale = moderateScale;
// global.$font = normalizeFont;

const onGestureEvent = Animated.event(
    [
        {
            nativeEvent: {
                translationX: translateX,
            },
        },
    ],
    { useNativeDriver: false }
);
export default function App() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <NavigationContainer>
                <Stack.Navigator

                >
                    <Stack.Group
                        screenOptions={{
                            gestureEnabled: true,          // 开启返回手势
                            fullScreenGestureEnabled: true,   // [表情]关闭全屏手势
                            presentation: 'card',
                        }}
                    >
                        <Stack.Screen name="Home" component={HomeScreen} />
                        <Stack.Screen name="Screen2" options={{
                            // headerShown: false,   // 关闭标题栏
                        }} component={Screen2} />
                        <Stack.Screen name="Screen3" options={{
                            // headerShown: false,   // 关闭标题栏
                        }} component={Screen3} />
                    </Stack.Group>
                    {/* <Stack.Screen name="Home" component={HomeScreen} />
                    <Stack.Screen name="Screen2" options={{
                        // headerShown: false,   // 关闭标题栏
                    }} component={Screen2} /> */}
                </Stack.Navigator>
            </NavigationContainer>
        </GestureHandlerRootView>
    );
}