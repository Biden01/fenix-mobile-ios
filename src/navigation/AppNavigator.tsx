import React, { useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from '@/theme';
import { useAuthStore, useNotificationStore } from '@/store';

import { Alert, Platform } from 'react-native';
import { authService, notificationService } from '@/api';
import { useT } from '@/i18n';

// Import screens
import { SplashScreen, LoginScreen, RegisterScreen } from '@/screens/auth';
import { DashboardScreen, TeamScreen, RankScreen, StatisticsScreen, KonkursScreen } from '@/screens/home';
import { StructureScreen } from '@/screens/structure';
import { ShopScreen, PackagesScreen, CartScreen, OrdersScreen } from '@/screens/shop';
import { FinanceScreen, WithdrawalScreen, TransferScreen, ReportsScreen } from '@/screens/finance';
import { ProfileScreen, NotificationsScreen } from '@/screens/profile';

// Import push notification service
import { registerForPushNotifications } from '@/services/pushService';

// Import custom tab bar
import { LiquidGlassTabBarWrapper } from '@/components/ui/LiquidGlassTabBar';

// Import types
import {
  RootStackParamList,
  AuthStackParamList,
  MainTabParamList,
  HomeStackParamList,
  ShopStackParamList,
  FinanceStackParamList,
} from './types';

// Create navigators
const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const ShopStack = createNativeStackNavigator<ShopStackParamList>();
const FinanceStack = createNativeStackNavigator<FinanceStackParamList>();

// Auth Navigator
function AuthNavigator() {
  const theme = useTheme();

  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <AuthStack.Screen name="Splash" component={SplashScreenWrapper} />
      <AuthStack.Screen name="Login" component={LoginScreenWrapper} />
      <AuthStack.Screen name="Register" component={RegisterScreenWrapper} />
    </AuthStack.Navigator>
  );
}

// Wrapper components to handle navigation
function SplashScreenWrapper({ navigation }: any) {
  return (
    <SplashScreen
      onAnimationComplete={() => navigation.replace('Login')}
    />
  );
}

function LoginScreenWrapper({ navigation }: any) {
  const t = useT();
  const handleForgotPassword = () => {
    if (Platform.OS === 'ios') {
      Alert.prompt(
        t.auth.forgotPasswordTitle,
        t.auth.forgotPasswordDesc,
        async (login) => {
          if (!login?.trim()) return;
          const result = await authService.forgotPassword(login.trim());
          if ('error' in result) {
            Alert.alert(t.common.error, result.error);
          } else {
            Alert.alert(t.common.ok, result.message || t.auth.instructionsSent);
          }
        },
        'plain-text'
      );
    } else {
      Alert.alert(
        t.auth.forgotPasswordTitle,
        t.auth.forgotPasswordAndroid,
        [{ text: t.common.ok }]
      );
    }
  };

  return (
    <LoginScreen
      onRegister={() => navigation.navigate('Register')}
      onForgotPassword={handleForgotPassword}
    />
  );
}

function RegisterScreenWrapper({ navigation, route }: any) {
  return (
    <RegisterScreen
      onBack={() => navigation.goBack()}
      sponsorIdFromLink={route.params?.sponsorId}
      legFromLink={route.params?.leg}
    />
  );
}

// Home Tab Stack
function HomeNavigator() {
  const theme = useTheme();

  return (
    <HomeStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <HomeStack.Screen name="Dashboard" component={DashboardScreenWrapper} />
      <HomeStack.Screen name="Notifications" component={NotificationsScreenWrapper} />
      <HomeStack.Screen name="Team" component={TeamScreenWrapper} />
      <HomeStack.Screen name="Rank" component={RankScreenWrapper} />
      <HomeStack.Screen name="Statistics" component={StatisticsScreenWrapper} />
      <HomeStack.Screen name="Konkurs" component={KonkursScreenWrapper} />
    </HomeStack.Navigator>
  );
}

function DashboardScreenWrapper({ navigation }: any) {
  return (
    <DashboardScreen
      onNotificationsPress={() => navigation.navigate('Notifications')}
      onTeamPress={() => navigation.navigate('Team')}
      onRankPress={() => navigation.navigate('Rank')}
      onStatisticsPress={() => navigation.navigate('Statistics')}
      onKonkursPress={() => navigation.navigate('Konkurs')}
    />
  );
}

function KonkursScreenWrapper({ navigation }: any) {
  return <KonkursScreen onBack={() => navigation.goBack()} />;
}

function NotificationsScreenWrapper({ navigation }: any) {
  return (
    <NotificationsScreen onBack={() => navigation.goBack()} />
  );
}

function TeamScreenWrapper({ navigation }: any) {
  return <TeamScreen onBack={() => navigation.goBack()} />;
}

function RankScreenWrapper({ navigation }: any) {
  return <RankScreen onBack={() => navigation.goBack()} />;
}

function StatisticsScreenWrapper({ navigation }: any) {
  return <StatisticsScreen onBack={() => navigation.goBack()} />;
}

// Shop Tab Stack
function ShopNavigator() {
  const theme = useTheme();

  return (
    <ShopStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <ShopStack.Screen name="ShopMain" component={ShopScreenWrapper} />
      <ShopStack.Screen name="Packages" component={PackagesScreenWrapper} />
      <ShopStack.Screen name="Cart" component={CartScreenWrapper} />
      <ShopStack.Screen name="Orders" component={OrdersScreenWrapper} />
    </ShopStack.Navigator>
  );
}

function ShopScreenWrapper({ navigation }: any) {
  return (
    <ShopScreen
      onViewCart={() => navigation.navigate('Cart')}
      onViewPackages={() => navigation.navigate('Packages')}
    />
  );
}

function CartScreenWrapper({ navigation }: any) {
  return (
    <CartScreen
      onBack={() => navigation.goBack()}
      onSuccess={() => navigation.navigate('Orders')}
    />
  );
}

function PackagesScreenWrapper({ navigation }: any) {
  return (
    <PackagesScreen
      onBack={() => navigation.goBack()}
      onPurchaseSuccess={() => navigation.goBack()}
    />
  );
}

function OrdersScreenWrapper({ navigation }: any) {
  return (
    <OrdersScreen onBack={() => navigation.goBack()} />
  );
}

// Finance Tab Stack
function FinanceNavigator() {
  const theme = useTheme();

  return (
    <FinanceStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <FinanceStack.Screen name="FinanceMain" component={FinanceScreenWrapper} />
      <FinanceStack.Screen name="Withdrawal" component={WithdrawalScreenWrapper} />
      <FinanceStack.Screen name="Transfer" component={TransferScreenWrapper} />
      <FinanceStack.Screen name="Reports" component={ReportsScreenWrapper} />
    </FinanceStack.Navigator>
  );
}

function FinanceScreenWrapper({ navigation }: any) {
  return (
    <FinanceScreen
      onWithdraw={() => navigation.navigate('Withdrawal')}
      onTransfer={() => navigation.navigate('Transfer')}
      onViewReports={() => navigation.navigate('Reports')}
    />
  );
}

function WithdrawalScreenWrapper({ navigation }: any) {
  return (
    <WithdrawalScreen onBack={() => navigation.goBack()} />
  );
}

function TransferScreenWrapper({ navigation }: any) {
  return (
    <TransferScreen onBack={() => navigation.goBack()} />
  );
}

function ReportsScreenWrapper({ navigation }: any) {
  return (
    <ReportsScreen onBack={() => navigation.goBack()} />
  );
}

// Profile Tab
function ProfileScreenWrapper() {
  const { logout } = useAuthStore();
  return <ProfileScreen onLogout={logout} />;
}

// Polls unread notification count every 60 seconds
function NotificationPoller() {
  const setUnreadCount = useNotificationStore((s) => s.setUnreadCount);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const poll = async () => {
      const res = await notificationService.getUnreadCount();
      if ('count' in res) setUnreadCount(res.count);
    };
    poll();
    intervalRef.current = setInterval(poll, 60_000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [setUnreadCount]);

  return null;
}

// Main Tab Navigator
function MainNavigator() {
  const theme = useTheme();

  return (
    <>
      <NotificationPoller />
      <MainTab.Navigator
      tabBar={(props) => <LiquidGlassTabBarWrapper {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <MainTab.Screen name="Home" component={HomeNavigator} />
      <MainTab.Screen name="Structure" component={StructureScreen} />
      <MainTab.Screen name="Shop" component={ShopNavigator} />
      <MainTab.Screen name="Finance" component={FinanceNavigator} />
      <MainTab.Screen name="Profile" component={ProfileScreenWrapper} />
    </MainTab.Navigator>
    </>
  );
}

// Root Navigator
export function AppNavigator() {
  const theme = useTheme();
  const { isAuthenticated } = useAuthStore();

  // Register for push notifications once the user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      registerForPushNotifications();
    }
  }, [isAuthenticated]);

  return (
    <NavigationContainer
      theme={{
        dark: theme.isDark,
        colors: {
          primary: theme.gold.primary,
          background: theme.colors.background,
          card: theme.colors.card,
          text: theme.colors.foreground,
          border: theme.colors.border,
          notification: theme.semantic.error,
        },
        fonts: {
          regular: {
            fontFamily: theme.fonts.regular,
            fontWeight: 'normal',
          },
          medium: {
            fontFamily: theme.fonts.medium,
            fontWeight: '500',
          },
          bold: {
            fontFamily: theme.fonts.bold,
            fontWeight: 'bold',
          },
          heavy: {
            fontFamily: theme.fonts.bold,
            fontWeight: '900',
          },
        },
      }}
    >
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <RootStack.Screen name="Main" component={MainNavigator} />
        ) : (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
