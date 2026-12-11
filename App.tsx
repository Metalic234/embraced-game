import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { I18nProvider } from './src/i18n';
import { colors } from './src/theme';
import { useDeck } from './src/useDeck';
import Cards from './src/screens/Cards';
import Dev from './src/screens/Dev';
import Home from './src/screens/Home';
import Mafia from './src/screens/Mafia';

type Route = 'home' | 'mafia' | 'cards' | 'dev';

export default function App() {
  return (
    <I18nProvider>
      <Shell />
    </I18nProvider>
  );
}

function Shell() {
  const [route, setRoute] = useState<Route>('home');
  const { deck, custom, addCard, removeCard, resetCards } = useDeck();

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <LinearGradient
          colors={[colors.bg0, colors.bg1, colors.bg2]}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.orbA} />
        <View style={styles.orbB} />

        <View style={styles.frame}>
          <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
            {route === 'home' ? (
              <Home
                onMafia={() => setRoute('mafia')}
                onCards={() => setRoute('cards')}
                onDev={() => setRoute('dev')}
              />
            ) : route === 'mafia' ? (
              <Mafia onExit={() => setRoute('home')} />
            ) : route === 'cards' ? (
              <Cards deck={deck} onBack={() => setRoute('home')} />
            ) : (
              <Dev
                custom={custom}
                addCard={addCard}
                removeCard={removeCard}
                resetCards={resetCards}
                onBack={() => setRoute('home')}
              />
            )}
          </SafeAreaView>
        </View>
        <StatusBar style="light" />
      </View>
    </SafeAreaProvider>
  );
}

const web = Platform.OS === 'web';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbA: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(255,92,138,0.13)',
    top: -120,
    left: -110,
  },
  orbB: {
    position: 'absolute',
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: 'rgba(167,139,250,0.12)',
    bottom: -140,
    right: -120,
  },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: 440,
    ...(web
      ? {
          maxHeight: 900,
          borderRadius: 36,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.08)',
          overflow: 'hidden',
        }
      : {}),
  },
});
