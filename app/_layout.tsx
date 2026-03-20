import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
// import { Stack } from 'expo-router';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { Dimensions } from 'react-native';
import 'react-native-reanimated';
// import Toast from 'react-native-toast-message';
import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: '(tabs)',
};
// 👉 你自己的页面
import { default as HomeScreen, default as ModalScreen } from './app/(tabs)/FirstList';
const screenWidth = Dimensions.get('window').width;
const Stack = createNativeStackNavigator();
export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack.Navigator
        screenOptions={{
          gestureEnabled: true,
          fullScreenGestureEnabled: true,
          // gestureDirection: 'horizontal',r

          // ❗ iOS 26 推荐写法（不要用 screenWidth）
          gestureResponseDistance: {
            end: 200,
          },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="screens/HomeScreen"
          component={ModalScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>

      <StatusBar style="auto" />

    </ThemeProvider>
  );
}