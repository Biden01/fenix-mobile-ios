import React, { useState, useCallback } from 'react';
import { View, Text, RefreshControl, TouchableOpacity, StyleSheet } from 'react-native';
import { ChevronLeft, Award } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { useAuthStore } from '@/store';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { GradientCard } from '@/components/ui/GradientCard';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { rankService, RankProgressResponse } from '@/api';
import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/config';

const RANG_NAMES: string[] = [
  '—', 'Партнёр', 'Менеджер', 'Директор',
  'Серебро', 'Золото', 'Платина', 'Бриллиант',
  'Корона', 'Топ-Менеджер', 'Президент', 'Вице-Президент', 'Посол',
];

const RANK_MILESTONES: number[] = [0, 150, 600, 1500, 4500, 9000, 18000, 36000, 72000, 144000, 288000, 576000, 1000000];

interface RankHistoryItem {
  rank: number;
  rank_name: string;
  achieved_at: string;
}

interface Props {
  onBack: () => void;
}

export function RankScreen({ onBack }: Props) {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [progress, setProgress] = useState<RankProgressResponse | null>(null);
  const [history, setHistory] = useState<RankHistoryItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const [progressRes, historyRes] = await Promise.all([
      rankService.getProgress(),
      apiClient.get<{ history: RankHistoryItem[] }>(ENDPOINTS.RANKS.HISTORY),
    ]);
    if (!('error' in progressRes)) {
      setProgress(progressRes.progress);
    }
    if (!historyRes.error && historyRes.data) {
      setHistory(historyRes.data.history || []);
    }
    setLoading(false);
  }, []);

  React.useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const currentRang = progress?.current_rank ?? user?.rank ?? 0;
  const nextRang = progress?.next_rank ?? (currentRang < 12 ? currentRang + 1 : 12);
  const nextMilestone = RANK_MILESTONES[nextRang] || 1000000;
  const weakLeg = Math.min(progress?.left_week_qv ?? 0, progress?.right_week_qv ?? 0);
  const progressPct = progress?.progress_percentage ?? Math.min((weakLeg / nextMilestone) * 100, 100);

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const styles = StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 20,
    },
    backBtn: {
      padding: 8,
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.muted,
    },
    title: {
      fontSize: theme.fontSizes.lg,
      fontFamily: theme.fonts.bold,
      color: theme.colors.foreground,
    },
    subtitle: {
      fontSize: theme.fontSizes.xs,
      color: theme.colors.mutedForeground,
      marginTop: 2,
    },
    rankCard: {
      alignItems: 'center',
      paddingVertical: 24,
      marginBottom: 16,
    },
    rankIcon: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: theme.gold.primary + '20',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    currentRankName: {
      fontSize: 22,
      fontFamily: theme.fonts.bold,
      color: theme.colors.goldForeground,
    },
    rankNumber: {
      fontSize: theme.fontSizes.sm,
      color: theme.colors.mutedForeground,
      marginTop: 4,
    },
    sectionTitle: {
      fontSize: theme.fontSizes.md,
      fontFamily: theme.fonts.semibold,
      color: theme.colors.foreground,
      marginBottom: 12,
    },
    progressLabel: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    progressText: {
      fontSize: theme.fontSizes.sm,
      color: theme.colors.foreground,
      fontFamily: theme.fonts.medium,
    },
    progressValue: {
      fontSize: theme.fontSizes.sm,
      color: theme.colors.goldForeground,
      fontFamily: theme.fonts.semibold,
    },
    legRow: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 16,
    },
    legCard: {
      flex: 1,
      padding: 12,
    },
    legTitle: {
      fontSize: theme.fontSizes.xs,
      color: theme.colors.mutedForeground,
      marginBottom: 4,
    },
    legValue: {
      fontSize: 18,
      fontFamily: theme.fonts.bold,
      color: theme.colors.foreground,
    },
    legSub: {
      fontSize: theme.fontSizes.xs,
      color: theme.colors.mutedForeground,
      marginTop: 2,
    },
    historyTitle: {
      fontSize: theme.fontSizes.md,
      fontFamily: theme.fonts.semibold,
      color: theme.colors.foreground,
      marginTop: 20,
      marginBottom: 12,
    },
    historyItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      gap: 12,
    },
    historyIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.gold.primary + '20',
      alignItems: 'center',
      justifyContent: 'center',
    },
    historyRank: {
      fontSize: theme.fontSizes.sm,
      fontFamily: theme.fonts.semibold,
      color: theme.colors.goldForeground,
    },
    historyDate: {
      fontSize: theme.fontSizes.xs,
      color: theme.colors.mutedForeground,
      marginTop: 2,
    },
    emptyText: {
      textAlign: 'center',
      color: theme.colors.mutedForeground,
      fontSize: theme.fontSizes.sm,
      paddingVertical: 20,
    },
  });

  return (
    <ScreenWrapper
      scrollable
      padded
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.gold.primary} />
      }
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <ChevronLeft size={20} color={theme.colors.foreground} />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>Мой ранг</Text>
          <Text style={styles.subtitle}>Прогресс и история</Text>
        </View>
      </View>

      {/* Current rank */}
      <GradientCard variant="gold" padding={16} style={styles.rankCard}>
        <View style={styles.rankIcon}>
          <Award size={36} color={theme.colors.goldForeground} />
        </View>
        <Text style={styles.currentRankName}>
          {progress?.current_rank_name || RANG_NAMES[currentRang] || `Ранг ${currentRang}`}
        </Text>
        <Text style={styles.rankNumber}>Уровень {currentRang} из 12</Text>
      </GradientCard>

      {/* Next rank progress */}
      {currentRang < 12 && (
        <>
          <Text style={styles.sectionTitle}>
            До ранга «{progress?.next_rank_name || RANG_NAMES[nextRang]}»
          </Text>
          <GradientCard variant="default" padding={16} style={{ marginBottom: 16 }}>
            <View style={styles.progressLabel}>
              <Text style={styles.progressText}>Слабая нога (нед.)</Text>
              <Text style={styles.progressValue}>
                {weakLeg.toLocaleString()} / {nextMilestone.toLocaleString()}
              </Text>
            </View>
            <ProgressBar value={Math.round(progressPct)} />
          </GradientCard>

          {progress && (
            <View style={styles.legRow}>
              <GradientCard variant="default" padding={12} style={styles.legCard}>
                <Text style={styles.legTitle}>Левая нога (нед.)</Text>
                <Text style={styles.legValue}>{progress.left_week_qv.toLocaleString()}</Text>
                <Text style={styles.legSub}>Всего: {parseFloat(progress.left_total_qv).toLocaleString()}</Text>
              </GradientCard>
              <GradientCard variant="default" padding={12} style={styles.legCard}>
                <Text style={styles.legTitle}>Правая нога (нед.)</Text>
                <Text style={styles.legValue}>{progress.right_week_qv.toLocaleString()}</Text>
                <Text style={styles.legSub}>Всего: {parseFloat(progress.right_total_qv).toLocaleString()}</Text>
              </GradientCard>
            </View>
          )}
        </>
      )}

      {/* History */}
      <Text style={styles.historyTitle}>История рангов</Text>
      <GradientCard variant="default" padding={0}>
        {loading ? (
          <Text style={styles.emptyText}>Загрузка...</Text>
        ) : history.length === 0 ? (
          <Text style={styles.emptyText}>История рангов пуста</Text>
        ) : (
          <React.Fragment>
            {history.map((item, index) => (
              <View key={`rank-${index}-${item.rank}`} style={styles.historyItem}>
                <View style={styles.historyIcon}>
                  <Award size={18} color={theme.colors.goldForeground} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.historyRank}>{item.rank_name || RANG_NAMES[item.rank]}</Text>
                  <Text style={styles.historyDate}>{formatDate(item.achieved_at)}</Text>
                </View>
                <Text style={{ fontSize: theme.fontSizes.xs, color: theme.colors.mutedForeground }}>
                  Уровень {item.rank}
                </Text>
              </View>
            ))}
          </React.Fragment>
        )}
      </GradientCard>
    </ScreenWrapper>
  );
}
