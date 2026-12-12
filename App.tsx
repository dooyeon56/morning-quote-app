import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { HomeScreen } from './src/screens/HomeScreen';
import { colors } from './src/theme';

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const styleId = 'morning-one-line-type';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    // Keep Korean words intact. `word-break` and `font-family` inherit into text.
    style.textContent = `
      #root {
        word-break: keep-all;
        font-family: system-ui, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif;
      }
    `;
    document.head.appendChild(style);
  }
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
        <StatusBar style="dark" />
        <HomeScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
