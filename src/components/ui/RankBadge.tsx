import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme';

// Rank definitions (id 0-12)
const RANKS = [
  { id: 0, name: 'Novice', shortName: 'N', color: '#9CA3AF' },
  { id: 1, name: 'Partner', shortName: 'P', color: '#94A3B8' },
  { id: 2, name: 'Manager', shortName: 'M', color: '#64748B' },
  { id: 3, name: 'Director', shortName: 'D', color: '#475569' },
  { id: 4, name: 'Silver', shortName: 'S', color: '#C0C0C0' },
  { id: 5, name: 'Gold', shortName: 'G', color: '#FFD700' },
  { id: 6, name: 'Diamond', shortName: 'Di', color: '#B9F2FF' },
  { id: 7, name: 'President', shortName: 'Pr', color: '#8B5CF6' },
  { id: 8, name: 'Consul', shortName: 'C', color: '#EC4899' },
  { id: 9, name: 'Silver Consul', shortName: 'SC', color: '#E2E8F0' },
  { id: 10, name: 'Gold Consul Central', shortName: 'GC', color: '#FDE047' },
  { id: 11, name: 'Diamond Consul', shortName: 'DC', color: '#67E8F9' },
  { id: 12, name: 'Gold Diamond', shortName: 'GD', color: '#F59E0B' },
] as const;

interface RankBadgeProps {
  rank: number;
  size?: 'sm' | 'md' | 'lg';
  showName?: boolean;
  style?: ViewStyle;
}

export function RankBadge({ rank, size = 'md', showName = false, style }: RankBadgeProps) {
  const theme = useTheme();
  const rankData = RANKS.find((r) => r.id === rank) || RANKS[0];

  const getDimensions = () => {
    switch (size) {
      case 'sm':
        return { width: 24, height: 24, fontSize: theme.fontSizes.xs };
      case 'lg':
        return { width: 48, height: 48, fontSize: theme.fontSizes.md };
      default:
        return { width: 32, height: 32, fontSize: theme.fontSizes.sm };
    }
  };

  const dims = getDimensions();
  const isGold = rank >= 5;

  return (
    <View style={[styles.container, style]}>
      {isGold ? (
        <LinearGradient
          colors={[theme.gold.primary, theme.gold.dark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.badge,
            {
              width: dims.width,
              height: dims.height,
              borderRadius: dims.width / 2,
            },
          ]}
        >
          <Text
            style={[
              styles.text,
              {
                fontFamily: theme.fonts.bold,
                fontSize: dims.fontSize,
                // Gold gradient is always bright — use dark text regardless of theme
                color: '#1A1000',
              },
            ]}
          >
            {rankData.shortName}
          </Text>
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.badge,
            {
              width: dims.width,
              height: dims.height,
              borderRadius: dims.width / 2,
              backgroundColor: rankData.color,
            },
          ]}
        >
          <Text
            style={[
              styles.text,
              {
                fontFamily: theme.fonts.bold,
                fontSize: dims.fontSize,
                // Light-colored ranks need dark text for legibility
                color: rank <= 1 || rank === 4 ? '#333333' : '#FFFFFF',
              },
            ]}
          >
            {rankData.shortName}
          </Text>
        </View>
      )}

      {showName && (
        <Text
          style={[
            styles.name,
            {
              fontFamily: theme.fonts.medium,
              fontSize: theme.fontSizes.xs,
              color: theme.colors.mutedForeground,
              marginLeft: theme.spacing[2],
            },
          ]}
        >
          {rankData.name}
        </Text>
      )}
    </View>
  );
}

export { RANKS };

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    textAlign: 'center',
  },
  name: {},
});
