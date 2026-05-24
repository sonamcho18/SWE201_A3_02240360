import React, { useEffect, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { AppProvider, useAppDispatch, useHydrated, useAuthState } from './src/state/store';
import { loadPersistedState } from './src/state/persistence';
import { setAuthToken } from './src/api/client';
import { useAuth } from './src/hooks/useAuth';
import { Loading } from './src/components/StateViews';
import Icon from './src/components/Icon';
import { theme } from './src/utils/theme';
import type { RootStackParamList } from './src/navigation/types';

import LoginScreen from './src/screens/LoginScreen';
import BookListScreen from './src/screens/BookListScreen';
import BookDetailScreen from './src/screens/BookDetailScreen';
import BookFormScreen from './src/screens/BookFormScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Logout icon button in the list header. */
function LogoutButton() {
  const { logout } = useAuth();
  return (
    <TouchableOpacity onPress={logout} hitSlop={10}>
      <Icon name="log-out-outline" size={22} color={theme.colors.surface} />
    </TouchableOpacity>
  );
}

const screenOptions = {
  headerStyle: { backgroundColor: theme.colors.primary },
  headerTintColor: theme.colors.surface,
  headerTitleStyle: { fontWeight: '700' as const, fontFamily: theme.serif },
};

/** Shows the app stack when authed, login otherwise. Waits for rehydration first. */
function RootNavigator() {
  const dispatch = useAppDispatch();
  const hydrated = useHydrated();
  const auth = useAuthState();
  const [bootstrapping, setBootstrapping] = useState(true);

  useEffect(() => {
    (async () => {
      const persisted = await loadPersistedState();
      if (persisted.auth && persisted.auth.token) {
        setAuthToken(persisted.auth.token);
      }
      dispatch({ type: 'HYDRATE', payload: persisted });
      setBootstrapping(false);
    })();
  }, [dispatch]);

  if (bootstrapping || !hydrated) {
    return <Loading message="Opening your library..." />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={screenOptions}>
        {auth ? (
          <>
            <Stack.Screen
              name="BookList"
              component={BookListScreen}
              options={{ title: 'My Library', headerRight: () => <LogoutButton /> }}
            />
            <Stack.Screen name="BookDetail" component={BookDetailScreen} options={{ title: 'Book Details' }} />
            <Stack.Screen
              name="BookForm"
              component={BookFormScreen}
              options={({ route }: { route: { params: RootStackParamList['BookForm'] } }) => ({
                title: route.params.mode === 'edit' ? 'Edit Book' : 'Add Book',
              })}
            />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
          <StatusBar style="light" />
          <RootNavigator />
        </View>
      </AppProvider>
    </SafeAreaProvider>
  );
}
