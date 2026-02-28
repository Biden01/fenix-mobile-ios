import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';

// Auth Stack
export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: {
    sponsorId?: string;
    leg?: 'left' | 'right';
  };
};

// Main Tab Navigator
export type MainTabParamList = {
  Home: undefined;
  Structure: undefined;
  Shop: undefined;
  Finance: undefined;
  Profile: undefined;
};

// Home Stack
export type HomeStackParamList = {
  Dashboard: undefined;
  Notifications: undefined;
  Team: undefined;
  Rank: undefined;
  Statistics: undefined;
  Konkurs: undefined;
};

// Shop Stack
export type ShopStackParamList = {
  ShopMain: undefined;
  Packages: undefined;
  Cart: undefined;
  Orders: undefined;
};

// Finance Stack
export type FinanceStackParamList = {
  FinanceMain: undefined;
  Withdrawal: undefined;
  Transfer: undefined;
  Reports: undefined;
};

// Root Stack
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};

// Screen Props
export type AuthStackScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<
  AuthStackParamList,
  T
>;

export type MainTabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> = NativeStackScreenProps<
  HomeStackParamList,
  T
>;

export type ShopStackScreenProps<T extends keyof ShopStackParamList> = NativeStackScreenProps<
  ShopStackParamList,
  T
>;

export type FinanceStackScreenProps<T extends keyof FinanceStackParamList> = NativeStackScreenProps<
  FinanceStackParamList,
  T
>;
