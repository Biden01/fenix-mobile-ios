import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {
  User,
  Phone,
  Mail,
  Link,
  Copy,
  Moon,
  Bell,
  Globe,
  LogOut,
  ChevronRight,
  Shield,
  HelpCircle,
} from 'lucide-react-native';
import { useTheme } from '@/theme';
import { ScreenWrapper, GradientCard, Avatar, RankBadge, GoldButton } from '@/components/ui';
import { useAuthStore, useThemeStore, useLanguageStore } from '@/store';
import { MEDIA_BASE_URL } from '@/api/config';
import { useT } from '@/i18n';
import { Language } from '@/i18n/translations';

interface ProfileScreenProps {
  onLogout: () => void;
}

export function ProfileScreen({ onLogout }: ProfileScreenProps) {
  const theme = useTheme();
  const { user } = useAuthStore();
  const { colorScheme, toggleColorScheme } = useThemeStore();
  const { language, setLanguage } = useLanguageStore();
  const t = useT();

  if (!user) return null;

  const handleCopyLink = async (link: string, isLeft: boolean) => {
    await Clipboard.setStringAsync(link);
    Alert.alert(t.profile.copied, isLeft ? t.profile.copiedLeft : t.profile.copiedRight);
  };

  const handleShareLink = async (link: string, isLeft: boolean) => {
    try {
      await Share.share({
        message: `${isLeft ? t.profile.shareLeft : t.profile.shareRight} ${link}`,
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      t.auth.logoutConfirmTitle,
      t.auth.logoutConfirmMsg,
      [
        { text: t.common.cancel, style: 'cancel' },
        {
          text: t.auth.logout,
          style: 'destructive',
          onPress: onLogout,
        },
      ]
    );
  };

  const handleLanguagePress = () => {
    Alert.alert(
      t.profile.selectLanguage,
      undefined,
      [
        {
          text: t.profile.langRu,
          onPress: () => setLanguage('ru' as Language),
          style: language === 'ru' ? 'default' : 'default',
        },
        {
          text: t.profile.langKz,
          onPress: () => setLanguage('kz' as Language),
        },
        { text: t.common.cancel, style: 'cancel' },
      ]
    );
  };

  const handleSecurityPress = () => {
    Alert.alert(t.profile.security, t.profile.securityMsg, [{ text: t.common.ok }]);
  };

  const handleHelpPress = () => {
    Alert.alert(t.profile.help, t.profile.helpMsg, [{ text: t.common.ok }]);
  };

  const MenuItem = ({
    icon: Icon,
    label,
    value,
    onPress,
    rightElement,
    danger,
  }: {
    icon: any;
    label: string;
    value?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
    danger?: boolean;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress && !rightElement}
      style={[
        styles.menuItem,
        {
          paddingVertical: theme.spacing[4],
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.menuIcon,
          {
            backgroundColor: danger ? `${theme.semantic.error}20` : theme.colors.muted,
            borderRadius: theme.borderRadius.lg,
            padding: theme.spacing[2],
          },
        ]}
      >
        <Icon size={20} color={danger ? theme.semantic.error : theme.colors.mutedForeground} />
      </View>
      <View style={{ flex: 1, marginLeft: theme.spacing[3] }}>
        <Text
          style={[
            {
              fontFamily: theme.fonts.medium,
              fontSize: theme.fontSizes.sm,
              color: danger ? theme.semantic.error : theme.colors.foreground,
            },
          ]}
        >
          {label}
        </Text>
        {value && (
          <Text
            style={[
              {
                fontFamily: theme.fonts.regular,
                fontSize: theme.fontSizes.xs,
                color: theme.colors.mutedForeground,
                marginTop: 2,
              },
            ]}
          >
            {value}
          </Text>
        )}
      </View>
      {rightElement || (onPress && <ChevronRight size={20} color={theme.colors.mutedForeground} />)}
    </TouchableOpacity>
  );

  return (
    <ScreenWrapper scrollable padded={false}>
      <View style={{ paddingHorizontal: theme.screenPadding.horizontal }}>
        <Text
          style={[
            {
              fontFamily: theme.fonts.displayBold,
              fontSize: theme.fontSizes['2xl'],
              color: theme.colors.foreground,
              marginBottom: theme.spacing[4],
            },
          ]}
        >
          {t.profile.title}
        </Text>

        {/* Profile Card */}
        <GradientCard variant="gold" style={{ marginBottom: theme.spacing[6] }}>
          <View style={styles.profileHeader}>
            <Avatar name={user.name} source={user.avatar ? `${MEDIA_BASE_URL}${user.avatar}` : undefined} size="xl" />
            <View style={styles.profileInfo}>
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.bold,
                    fontSize: theme.fontSizes.xl,
                    color: theme.colors.foreground,
                    marginBottom: theme.spacing[1],
                  },
                ]}
              >
                {user.name}
              </Text>
              <RankBadge rank={user.rank} size="md" showName />
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.regular,
                    fontSize: theme.fontSizes.xs,
                    color: theme.colors.mutedForeground,
                    marginTop: theme.spacing[2],
                  },
                ]}
              >
                ID: {user.id}
              </Text>
            </View>
          </View>

          <View style={[styles.profileDetails, { marginTop: theme.spacing[4] }]}>
            <View style={styles.profileDetailRow}>
              <Phone size={16} color={theme.colors.mutedForeground} />
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.regular,
                    fontSize: theme.fontSizes.sm,
                    color: theme.colors.foreground,
                    marginLeft: theme.spacing[2],
                  },
                ]}
              >
                {user.phone}
              </Text>
            </View>
            <View style={[styles.profileDetailRow, { marginTop: theme.spacing[2] }]}>
              <Mail size={16} color={theme.colors.mutedForeground} />
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.regular,
                    fontSize: theme.fontSizes.sm,
                    color: theme.colors.foreground,
                    marginLeft: theme.spacing[2],
                  },
                ]}
              >
                {user.email}
              </Text>
            </View>
          </View>
        </GradientCard>

        {/* Referral Links */}
        <GradientCard style={{ marginBottom: theme.spacing[6] }}>
          <Text
            style={[
              {
                fontFamily: theme.fonts.semibold,
                fontSize: theme.fontSizes.md,
                color: theme.colors.foreground,
                marginBottom: theme.spacing[4],
              },
            ]}
          >
            {t.profile.referralLinks}
          </Text>

          <View style={styles.linkCard}>
            <View style={styles.linkHeader}>
              <Link size={16} color={theme.colors.goldForeground} />
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.medium,
                    fontSize: theme.fontSizes.sm,
                    color: theme.colors.foreground,
                    marginLeft: theme.spacing[2],
                  },
                ]}
              >
                {t.profile.leftLeg}
              </Text>
            </View>
            <View style={styles.linkActions}>
              <TouchableOpacity
                onPress={() => handleCopyLink(user.leftLegLink, true)}
                style={[
                  styles.linkButton,
                  {
                    backgroundColor: theme.colors.muted,
                    borderRadius: theme.borderRadius.lg,
                    padding: theme.spacing[2],
                  },
                ]}
              >
                <Copy size={18} color={theme.colors.foreground} />
              </TouchableOpacity>
              <GoldButton
                title={t.profile.share}
                onPress={() => handleShareLink(user.leftLegLink, true)}
                size="sm"
                fullWidth={false}
                style={{ marginLeft: theme.spacing[2] }}
              />
            </View>
          </View>

          <View style={[styles.linkCard, { marginTop: theme.spacing[3] }]}>
            <View style={styles.linkHeader}>
              <Link size={16} color={theme.colors.goldForeground} />
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.medium,
                    fontSize: theme.fontSizes.sm,
                    color: theme.colors.foreground,
                    marginLeft: theme.spacing[2],
                  },
                ]}
              >
                {t.profile.rightLeg}
              </Text>
            </View>
            <View style={styles.linkActions}>
              <TouchableOpacity
                onPress={() => handleCopyLink(user.rightLegLink, false)}
                style={[
                  styles.linkButton,
                  {
                    backgroundColor: theme.colors.muted,
                    borderRadius: theme.borderRadius.lg,
                    padding: theme.spacing[2],
                  },
                ]}
              >
                <Copy size={18} color={theme.colors.foreground} />
              </TouchableOpacity>
              <GoldButton
                title={t.profile.share}
                onPress={() => handleShareLink(user.rightLegLink, false)}
                size="sm"
                fullWidth={false}
                style={{ marginLeft: theme.spacing[2] }}
              />
            </View>
          </View>
        </GradientCard>

        {/* Settings */}
        <GradientCard style={{ marginBottom: theme.spacing[6] }} padding={0}>
          <View style={{ paddingHorizontal: theme.spacing[4], paddingTop: theme.spacing[4] }}>
            <Text
              style={[
                {
                  fontFamily: theme.fonts.semibold,
                  fontSize: theme.fontSizes.md,
                  color: theme.colors.foreground,
                  marginBottom: theme.spacing[2],
                },
              ]}
            >
              {t.profile.settings}
            </Text>
          </View>

          <View style={{ paddingHorizontal: theme.spacing[4] }}>
            <MenuItem
              icon={Moon}
              label={t.profile.darkTheme}
              rightElement={
                <Switch
                  value={colorScheme === 'dark'}
                  onValueChange={toggleColorScheme}
                  trackColor={{
                    false: theme.colors.muted,
                    true: theme.gold.primary,
                  }}
                  thumbColor="#FFF"
                />
              }
            />
            <MenuItem
              icon={Bell}
              label={t.profile.notifications}
              value={t.profile.notificationsEnabled}
            />
            <MenuItem
              icon={Globe}
              label={t.profile.language}
              value={t.profile.currentLang}
              onPress={handleLanguagePress}
            />
            <MenuItem
              icon={Shield}
              label={t.profile.security}
              onPress={handleSecurityPress}
            />
            <MenuItem
              icon={HelpCircle}
              label={t.profile.help}
              onPress={handleHelpPress}
            />
          </View>
        </GradientCard>

        {/* Logout */}
        <GradientCard padding={0} style={{ marginBottom: theme.spacing[6] }}>
          <View style={{ paddingHorizontal: theme.spacing[4] }}>
            <MenuItem
              icon={LogOut}
              label={t.profile.logout}
              onPress={handleLogout}
              danger
            />
          </View>
        </GradientCard>

        {/* Version */}
        <Text
          style={[
            {
              fontFamily: theme.fonts.regular,
              fontSize: theme.fontSizes.xs,
              color: theme.colors.mutedForeground,
              textAlign: 'center',
              marginBottom: theme.spacing[4],
            },
          ]}
        >
          FenixApp v1.0.0
        </Text>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  profileDetails: {},
  profileDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  linkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkButton: {},
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {},
});
