import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Bell,
  Wallet,
  CreditCard,
  Users,
  Gift,
  DollarSign,
  TrendingUp,
  Scale,
  Award,
  CheckCircle,
  Trophy,
  BarChart2,
  Ticket,
} from 'lucide-react-native';
import { useTheme } from '@/theme';
import {
  ScreenWrapper,
  GradientCard,
  RankBadge,
  StatCard,
  ProgressBar,
  Avatar,
  RANKS,
} from '@/components/ui';
import { useAuthStore } from '@/store';
import { rankService, notificationService, RankProgressResponse } from '@/api';
import { MEDIA_BASE_URL } from '@/api/config';
import { useT } from '@/i18n';

interface DashboardScreenProps {
  onNotificationsPress: () => void;
  onTeamPress?: () => void;
  onRankPress?: () => void;
  onStatisticsPress?: () => void;
  onKonkursPress?: () => void;
}

export function DashboardScreen({ onNotificationsPress, onTeamPress, onRankPress, onStatisticsPress, onKonkursPress }: DashboardScreenProps) {
  const theme = useTheme();
  const t = useT();
  const { user, refreshProfile } = useAuthStore();
  const [rankProgress, setRankProgress] = useState<RankProgressResponse | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      // Fetch rank progress
      const progressResult = await rankService.getProgress();
      if (!('error' in progressResult)) {
        setRankProgress(progressResult.progress);
      }

      // Fetch unread notifications count
      const unreadResult = await notificationService.getUnreadCount();
      if (!('error' in unreadResult)) {
        setUnreadCount(unreadResult.count);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refreshProfile(), fetchData()]);
    setRefreshing(false);
  }, [refreshProfile, fetchData]);

  if (!user) return null;

  // Use real data from API or fallback to user data
  const leftLegQV = rankProgress ? parseFloat(rankProgress.left_total_qv) : user.leftSum;
  const rightLegQV = rankProgress ? parseFloat(rankProgress.right_total_qv) : user.rightSum;
  const leftRefCount = rankProgress?.left_ref_count || 0;
  const rightRefCount = rankProgress?.right_ref_count || 0;

  // Binary MLM rank milestones — index = rank ID, value = min QV required per leg
  const RANK_MILESTONES = [0, 900, 1000, 3000, 10500, 25000, 60000, 90000, 250000, 900000, 3000000, 8000000, 24000000];
  // Min referral inv QV required per leg per rank (0 = not checked)
  const RANK_MILESTONE_REF = [0, 50, 100, 200, 400, 800, 1000, 2000, 4000, 8000, 16000, 32000, 0];

  const currentRankId = rankProgress?.current_rank ?? user.rank;
  const nextRankId = rankProgress?.next_rank ?? (currentRankId < 12 ? currentRankId + 1 : 12);
  const requiredQV = RANK_MILESTONES[nextRankId] ?? 900;
  const requiredRefQV = RANK_MILESTONE_REF[nextRankId] ?? 0;

  // QV от прямых рефералов по каждой ноге
  const leftInvQV = rankProgress ? parseFloat(rankProgress.left_inv_total_qv) : 0;
  const rightInvQV = rankProgress ? parseFloat(rankProgress.right_inv_total_qv) : 0;

  // Прогресс = слабая нога (обе ноги должны быть >= milestone)
  const weakLeg = Math.min(leftLegQV, rightLegQV);
  const overallProgress = requiredQV > 0 ? Math.min(100, Math.round((weakLeg / requiredQV) * 100)) : 0;

  const nextRank = {
    current: currentRankId,
    next: nextRankId,
    leftLeg: { current: leftLegQV, required: requiredQV },
    rightLeg: { current: rightLegQV, required: requiredQV },
    leftInv: { current: leftInvQV, required: requiredRefQV },
    rightInv: { current: rightInvQV, required: requiredRefQV },
    progress: overallProgress,
  };

  // Dynamic achievements based on real data
  const totalPartners = leftRefCount + rightRefCount;
  const achievements = [
    { icon: Users, label: t.dashboard.partner10, unlocked: totalPartners >= 10 },
    { icon: TrendingUp, label: t.dashboard.earned1M, unlocked: user.totalBonus >= 1000000 },
    { icon: Scale, label: t.dashboard.balanced, unlocked: Math.abs(leftLegQV - rightLegQV) < requiredQV * 0.1 },
    { icon: Award, label: t.dashboard.eliteRank, unlocked: user.rank >= 5 },
  ];

  return (
    <ScreenWrapper
      scrollable
      padded={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={theme.gold.primary}
        />
      }
    >
      <View style={{ paddingHorizontal: theme.screenPadding.horizontal }}>
        {/* Header */}
        <View style={styles.header}>
          <Text
            style={[
              styles.headerTitle,
              {
                fontFamily: theme.fonts.displayBold,
                fontSize: theme.fontSizes['2xl'],
                color: theme.colors.foreground,
              },
            ]}
          >
            FenixApp
          </Text>
          <TouchableOpacity
            onPress={onNotificationsPress}
            style={[
              styles.notificationButton,
              {
                backgroundColor: theme.colors.card,
                borderRadius: theme.borderRadius.full,
                padding: theme.spacing[2],
              },
            ]}
          >
            <Bell size={24} color={theme.colors.foreground} />
            {unreadCount > 0 && (
              <View
                style={[
                  styles.notificationDot,
                  {
                    backgroundColor: theme.semantic.error,
                    top: 6,
                    right: 6,
                  },
                ]}
              >
                {unreadCount <= 9 && (
                  <Text style={{ color: '#FFF', fontSize: 8, fontWeight: 'bold' }}>
                    {unreadCount}
                  </Text>
                )}
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <GradientCard variant="gold" style={{ marginBottom: theme.spacing[6] }}>
          <View style={styles.profileHeader}>
            <Avatar name={user.name} source={user.avatar ? `${MEDIA_BASE_URL}${user.avatar}` : undefined} size="lg" />
            <View style={styles.profileInfo}>
              <Text
                style={[
                  styles.profileName,
                  {
                    fontFamily: theme.fonts.bold,
                    fontSize: theme.fontSizes.lg,
                    color: theme.colors.foreground,
                  },
                ]}
              >
                {user.name}
              </Text>
              <View style={styles.rankRow}>
                <RankBadge rank={user.rank} size="sm" showName />
              </View>
              <Text
                style={[
                  styles.sponsorText,
                  {
                    fontFamily: theme.fonts.regular,
                    fontSize: theme.fontSizes.xs,
                    color: theme.colors.mutedForeground,
                  },
                ]}
              >
                {t.auth.sponsor}: {user.sponsorId}
              </Text>
            </View>
          </View>

          {/* Achievements */}
          <View style={styles.achievementsGrid}>
            {achievements.map((achievement, index) => (
              <View
                key={index}
                style={[
                  styles.achievementChip,
                  {
                    backgroundColor: achievement.unlocked
                      ? theme.colors.goldSurface
                      : `${theme.colors.mutedForeground}12`,
                    borderRadius: theme.borderRadius.full,
                    borderWidth: 1,
                    borderColor: achievement.unlocked
                      ? `${theme.colors.goldForeground}40`
                      : theme.colors.border,
                  },
                ]}
              >
                <achievement.icon
                  size={14}
                  color={
                    achievement.unlocked
                      ? theme.colors.goldForeground
                      : theme.colors.mutedForeground
                  }
                />
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: theme.fonts.medium,
                    fontSize: theme.fontSizes.xs,
                    color: achievement.unlocked
                      ? theme.colors.goldForeground
                      : theme.colors.mutedForeground,
                    marginLeft: theme.spacing[1],
                  }}
                >
                  {achievement.label}
                </Text>
              </View>
            ))}
          </View>
        </GradientCard>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard
            icon={<Wallet size={18} color={theme.colors.goldForeground} />}
            label={t.dashboard.balance}
            value={`${(user.balance ?? 0).toLocaleString('ru-KZ')} ₸`}
            style={{ flex: 1, marginRight: theme.spacing[2] }}
          />
          <StatCard
            icon={<CreditCard size={18} color={theme.colors.goldForeground} />}
            label={t.dashboard.deposit}
            value={`${(user.deposit ?? 0).toLocaleString('ru-KZ')} ₸`}
            style={{ flex: 1, marginLeft: theme.spacing[2] }}
          />
        </View>

        <View style={[styles.statsGrid, { marginTop: theme.spacing[3] }]}>
          <StatCard
            icon={<Users size={18} color={theme.colors.goldForeground} />}
            label={t.dashboard.referralBonus}
            value={`${(user.referralBonus ?? 0).toLocaleString('ru-KZ')} ₸`}
            style={{ flex: 1, marginRight: theme.spacing[2] }}
          />
          <StatCard
            icon={<Gift size={18} color={theme.colors.goldForeground} />}
            label={t.dashboard.binaryBonus}
            value={`${(user.binaryBonus ?? 0).toLocaleString('ru-KZ')} ₸`}
            style={{ flex: 1, marginLeft: theme.spacing[2] }}
          />
        </View>

        <View style={[styles.statsGrid, { marginTop: theme.spacing[3] }]}>
          <StatCard
            icon={<DollarSign size={18} color={theme.colors.goldForeground} />}
            label={t.dashboard.totalEarned}
            value={`${(user.totalBonus ?? 0).toLocaleString('ru-KZ')} ₸`}
            style={{ flex: 1, marginRight: theme.spacing[2] }}
          />
          <StatCard
            icon={<TrendingUp size={18} color={theme.semantic.success} />}
            label={t.finance.cashback}
            value={`${(user.cashback ?? 0).toLocaleString('ru-KZ')} ₸`}
            style={{ flex: 1, marginLeft: theme.spacing[2] }}
          />
        </View>

        {/* Quick Nav */}
        <View style={{ flexDirection: 'row', gap: theme.spacing[2], marginTop: theme.spacing[4], marginBottom: theme.spacing[2] }}>
          {([
            { icon: Users,    label: 'Команда',    onPress: onTeamPress },
            { icon: Trophy,   label: 'Ранг',       onPress: onRankPress },
            { icon: BarChart2,label: 'Статистика', onPress: onStatisticsPress },
            { icon: Ticket,   label: 'Конкурс',    onPress: onKonkursPress },
          ] as const).map(({ icon: Icon, label, onPress }) => (
            <TouchableOpacity
              key={label}
              onPress={onPress}
              style={{
                flex: 1,
                backgroundColor: theme.colors.card,
                borderRadius: theme.borderRadius.lg,
                padding: theme.spacing[3],
                alignItems: 'center',
                borderWidth: 1,
                borderColor: theme.colors.border,
              }}
            >
              <Icon size={22} color={theme.colors.goldForeground} style={{ marginBottom: 4 }} />
              <Text
                numberOfLines={1}
                style={{
                  fontSize: theme.fontSizes.xs,
                  color: theme.colors.mutedForeground,
                  fontFamily: theme.fonts.medium,
                }}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Rank Roadmap */}
        <View style={{ marginTop: theme.spacing[6] }}>
          <Text
            style={[
              {
                fontFamily: theme.fonts.semibold,
                fontSize: theme.fontSizes.md,
                color: theme.colors.foreground,
                marginBottom: theme.spacing[3],
              },
            ]}
          >
            {t.dashboard.rankRoad}
          </Text>

          <GradientCard padding={theme.spacing[3]}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingVertical: theme.spacing[2] }}
            >
              {RANKS.map((rank, index) => {
                const isPassed = rank.id < nextRank.current;
                const isCurrent = rank.id === nextRank.current;
                const isNext = rank.id === nextRank.next;

                return (
                  <View
                    key={rank.id}
                    style={[
                      styles.rankItem,
                      { marginRight: index < RANKS.length - 1 ? theme.spacing[2] : 0 },
                    ]}
                  >
                    {isPassed ? (
                      <LinearGradient
                        colors={[theme.gold.dark, theme.gold.darker]}
                        style={[styles.rankCircle]}
                      >
                        <CheckCircle size={20} color="#FFF" />
                      </LinearGradient>
                    ) : isCurrent ? (
                      <LinearGradient
                        colors={[theme.gold.primary, theme.gold.dark]}
                        style={[styles.rankCircle, theme.shadows.gold]}
                      >
                        <Text style={styles.rankNumber}>{rank.id}</Text>
                      </LinearGradient>
                    ) : isNext ? (
                      <View
                        style={[
                          styles.rankCircle,
                          {
                            backgroundColor: `${theme.gold.primary}15`,
                            borderColor: `${theme.gold.primary}60`,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.rankNumber,
                            { color: theme.gold.dark },
                          ]}
                        >
                          {rank.id}
                        </Text>
                      </View>
                    ) : (
                      <View
                        style={[
                          styles.rankCircle,
                          {
                            backgroundColor: theme.colors.muted,
                            borderColor: theme.colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.rankNumber,
                            { color: theme.colors.mutedForeground },
                          ]}
                        >
                          {rank.id}
                        </Text>
                      </View>
                    )}
                    <Text
                      style={[
                        {
                          fontFamily: theme.fonts.medium,
                          fontSize: 9,
                          color: isCurrent
                            ? theme.colors.goldForeground
                            : theme.colors.mutedForeground,
                          marginTop: theme.spacing[1],
                          textAlign: 'center',
                          width: 56,
                        },
                      ]}
                      numberOfLines={2}
                    >
                      {rank.name}
                    </Text>
                  </View>
                );
              })}
            </ScrollView>
          </GradientCard>
        </View>

        {/* Next Rank Progress */}
        <View style={{ marginTop: theme.spacing[6] }}>
          <GradientCard>
            <View style={styles.progressHeader}>
              <Text
                numberOfLines={1}
                style={[
                  {
                    fontFamily: theme.fonts.semibold,
                    fontSize: theme.fontSizes.md,
                    color: theme.colors.foreground,
                    flex: 1,
                    marginRight: theme.spacing[2],
                  },
                ]}
              >
                {t.dashboard.progressTo}{' '}
                {RANKS.find((r) => r.id === nextRank.next)?.name || 'Diamond'}
              </Text>
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.medium,
                    fontSize: theme.fontSizes.sm,
                    color: theme.colors.mutedForeground,
                  },
                ]}
              >
                {nextRank.progress}%
              </Text>
            </View>

            <View style={{ marginTop: theme.spacing[4] }}>
              <ProgressBar
                value={Math.min(100, nextRank.leftLeg.required > 0 ? (nextRank.leftLeg.current / nextRank.leftLeg.required) * 100 : 0)}
                label={t.dashboard.leftLeg}
                showPercentage
                height={6}
              />
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.regular,
                    fontSize: theme.fontSizes.xs,
                    color: theme.colors.mutedForeground,
                    marginTop: 4,
                    marginBottom: theme.spacing[3],
                  },
                ]}
              >
                {(nextRank.leftLeg.current ?? 0).toLocaleString('ru-KZ')} /{' '}
                {(nextRank.leftLeg.required ?? 0).toLocaleString('ru-KZ')} QV
              </Text>

              <ProgressBar
                value={Math.min(100, nextRank.rightLeg.required > 0 ? (nextRank.rightLeg.current / nextRank.rightLeg.required) * 100 : 0)}
                label={t.dashboard.rightLeg}
                showPercentage
                height={6}
              />
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.regular,
                    fontSize: theme.fontSizes.xs,
                    color: theme.colors.mutedForeground,
                    marginTop: 4,
                    marginBottom: theme.spacing[3],
                  },
                ]}
              >
                {(nextRank.rightLeg.current ?? 0).toLocaleString('ru-KZ')} /{' '}
                {(nextRank.rightLeg.required ?? 0).toLocaleString('ru-KZ')} QV
              </Text>

              {rankProgress && (rankProgress.left_week_qv > 0 || rankProgress.right_week_qv > 0) && (
                <View style={[{ backgroundColor: theme.colors.muted, borderRadius: theme.borderRadius.lg, padding: theme.spacing[3], marginBottom: theme.spacing[3] }]}>
                  <Text style={{ fontFamily: theme.fonts.medium, fontSize: theme.fontSizes.xs, color: theme.colors.mutedForeground, marginBottom: theme.spacing[1] }}>
                    {t.dashboard.thisWeek}
                  </Text>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text numberOfLines={1} style={{ fontFamily: theme.fonts.semibold, fontSize: theme.fontSizes.sm, color: theme.colors.foreground, flex: 1, marginRight: 4 }}>
                      {t.dashboard.leftLeg}: {(rankProgress.left_week_qv ?? 0).toLocaleString('ru-KZ')} QV
                    </Text>
                    <Text numberOfLines={1} style={{ fontFamily: theme.fonts.semibold, fontSize: theme.fontSizes.sm, color: theme.colors.foreground, flex: 1, textAlign: 'right' }}>
                      {t.dashboard.rightLeg}: {(rankProgress.right_week_qv ?? 0).toLocaleString('ru-KZ')} QV
                    </Text>
                  </View>
                </View>
              )}

              {nextRank.leftInv.required > 0 && (
                <>
                  <ProgressBar
                    value={Math.min(100, (nextRank.leftInv.current / nextRank.leftInv.required) * 100)}
                    label={t.dashboard.leftLegInv}
                    showPercentage
                    height={6}
                    variant="info"
                  />
                  <Text
                    style={[
                      {
                        fontFamily: theme.fonts.regular,
                        fontSize: theme.fontSizes.xs,
                        color: theme.colors.mutedForeground,
                        marginTop: 4,
                        marginBottom: theme.spacing[3],
                      },
                    ]}
                  >
                    {(nextRank.leftInv.current ?? 0).toLocaleString('ru-KZ')} /{' '}
                    {(nextRank.leftInv.required ?? 0).toLocaleString('ru-KZ')} QV
                  </Text>

                  <ProgressBar
                    value={Math.min(100, (nextRank.rightInv.current / nextRank.rightInv.required) * 100)}
                    label={t.dashboard.rightLegInv}
                    showPercentage
                    height={6}
                    variant="info"
                  />
                  <Text
                    style={[
                      {
                        fontFamily: theme.fonts.regular,
                        fontSize: theme.fontSizes.xs,
                        color: theme.colors.mutedForeground,
                        marginTop: 4,
                      },
                    ]}
                  >
                    {(nextRank.rightInv.current ?? 0).toLocaleString('ru-KZ')} /{' '}
                    {(nextRank.rightInv.required ?? 0).toLocaleString('ru-KZ')} QV
                  </Text>
                </>
              )}
            </View>

            <View
              style={[
                styles.rewardBanner,
                {
                  backgroundColor: theme.gold.light,
                  borderRadius: theme.borderRadius.lg,
                  borderWidth: 1,
                  borderColor: `${theme.gold.primary}30`,
                  padding: theme.spacing[3],
                  marginTop: theme.spacing[4],
                },
              ]}
            >
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.medium,
                    fontSize: theme.fontSizes.xs,
                    color: theme.colors.foreground,
                  },
                ]}
              >
                {t.dashboard.rankReward}{' '}
                {RANKS.find((r) => r.id === nextRank.next)?.name || 'Diamond'}:
              </Text>
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.bold,
                    fontSize: theme.fontSizes.md,
                    color: theme.gold.darker,
                    marginTop: 4,
                  },
                ]}
              >
                + 50,000 ₸ {t.dashboard.rankBonus}
              </Text>
            </View>
          </GradientCard>
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {},
  notificationButton: {
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    minWidth: 14,
    height: 14,
    borderRadius: 7,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  profileHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  profileName: {
    marginBottom: 4,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  sponsorText: {},
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  achievementChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statsGrid: {
    flexDirection: 'row',
  },
  rankItem: {
    alignItems: 'center',
  },
  rankCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  rankNumber: {
    // Dark text on gold gradient — readable in both light and dark themes
    color: '#1A1000',
    fontWeight: 'bold',
    fontSize: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rewardBanner: {},
});
