import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { Search, Users, TrendingUp, ChevronRight, ChevronDown } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme';
import { ScreenWrapper, GradientCard, GlassInput, RankBadge, Tabs, Avatar } from '@/components/ui';
import { useAuthStore } from '@/store';
import { treeService, TreeNode as TreeNodeType, VolumeResponse, DownlineItem } from '@/api';
import { useT } from '@/i18n';

// Transform API tree node to display format
interface DisplayTreeNode {
  id: string;
  name: string;
  rank: number;
  qv: number;
  left: DisplayTreeNode | null;
  right: DisplayTreeNode | null;
}

const transformTreeNode = (node: TreeNodeType | null): DisplayTreeNode | null => {
  if (!node) return null;
  return {
    id: String(node.id ?? node.user_id ?? 0),
    name: node.user?.fio || node.user?.login || `ID ${node.user_id}`,
    rank: node.user?.rang || 0,
    qv: node.amount_qv || 0,
    left: transformTreeNode(node.left),
    right: transformTreeNode(node.right),
  };
};

interface TreeNodeComponentProps {
  node: DisplayTreeNode;
  theme: any;
  expanded: Set<string>;
  toggleExpanded: (id: string) => void;
}

function TreeNodeComponent({ node, theme, expanded, toggleExpanded }: TreeNodeComponentProps) {
  const hasChildren = node.left || node.right;
  const isExpanded = expanded.has(node.id);

  return (
    <View style={styles.treeNodeContainer}>
      <TouchableOpacity
        onPress={() => hasChildren && toggleExpanded(node.id)}
        style={[
          styles.treeNode,
          {
            backgroundColor: theme.colors.card,
            borderRadius: theme.borderRadius.xl,
            borderWidth: 2,
            borderColor: theme.colors.border,
            padding: theme.spacing[3],
            minWidth: 120,
          },
          theme.shadows.md,
        ]}
      >
        <Avatar name={node.name} size="sm" showBorder={false} />
        <Text
          style={[
            {
              fontFamily: theme.fonts.semibold,
              fontSize: theme.fontSizes.xs,
              color: theme.colors.foreground,
              marginTop: theme.spacing[1],
              textAlign: 'center',
            },
          ]}
          numberOfLines={1}
        >
          {node.name}
        </Text>
        <RankBadge rank={node.rank} size="sm" style={{ marginTop: 4 }} />
        <Text
          style={[
            {
              fontFamily: theme.fonts.regular,
              fontSize: 10,
              color: theme.colors.mutedForeground,
              marginTop: 2,
            },
          ]}
        >
          {(node.qv ?? 0).toLocaleString()} QV
        </Text>
      </TouchableOpacity>

      {hasChildren && isExpanded && (
        <View style={styles.childrenContainer}>
          <View style={[styles.connectorLine, { backgroundColor: theme.colors.border }]} />
          <View style={styles.childrenRow}>
            {node.left ? (
              <TreeNodeComponent
                node={node.left}
                theme={theme}
                expanded={expanded}
                toggleExpanded={toggleExpanded}
              />
            ) : (
              <View
                style={[
                  styles.emptyNode,
                  {
                    borderColor: theme.colors.border,
                    borderRadius: theme.borderRadius.full,
                  },
                ]}
              >
                <Text style={{ color: theme.colors.mutedForeground, fontSize: 24 }}>+</Text>
              </View>
            )}
            {node.right ? (
              <TreeNodeComponent
                node={node.right}
                theme={theme}
                expanded={expanded}
                toggleExpanded={toggleExpanded}
              />
            ) : (
              <View
                style={[
                  styles.emptyNode,
                  {
                    borderColor: theme.colors.border,
                    borderRadius: theme.borderRadius.full,
                  },
                ]}
              >
                <Text style={{ color: theme.colors.mutedForeground, fontSize: 24 }}>+</Text>
              </View>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

interface LinearNodeProps {
  node: any;
  theme: any;
  level?: number;
}

function LinearNode({ node, theme, level = 0 }: LinearNodeProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const tLin = useT();
  const hasChildren = node.children && node.children.length > 0;

  return (
    <View style={{ marginBottom: theme.spacing[2] }}>
      <TouchableOpacity
        onPress={() => hasChildren && setIsExpanded(!isExpanded)}
        style={[
          {
            backgroundColor: theme.colors.card,
            borderRadius: theme.borderRadius.xl,
            padding: theme.spacing[4],
            borderWidth: 1,
            borderColor: theme.colors.border,
            marginLeft: level * 16,
          },
        ]}
      >
        <View style={styles.linearNodeContent}>
          <Avatar name={node.name} size="sm" showBorder={false} />
          <View style={{ flex: 1, marginLeft: theme.spacing[3] }}>
            <View style={styles.linearNodeHeader}>
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.semibold,
                    fontSize: theme.fontSizes.sm,
                    color: theme.colors.foreground,
                  },
                ]}
              >
                {node.name}
              </Text>
              <RankBadge rank={node.rank} size="sm" />
              {node.status === 'leader' && (
                <View
                  style={[
                    {
                      backgroundColor: `${theme.semantic.success}20`,
                      paddingHorizontal: theme.spacing[2],
                      paddingVertical: 2,
                      borderRadius: theme.borderRadius.full,
                    },
                  ]}
                >
                  <Text
                    style={[
                      {
                        fontFamily: theme.fonts.medium,
                        fontSize: 10,
                        color: theme.semantic.success,
                      },
                    ]}
                  >
                    {tLin.structure.leader}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.linearNodeMeta}>
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.regular,
                    fontSize: theme.fontSizes.xs,
                    color: theme.colors.mutedForeground,
                  },
                ]}
              >
                {node.registeredAt ? new Date(node.registeredAt).toLocaleDateString('ru-RU') : ''}
              </Text>
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.regular,
                    fontSize: theme.fontSizes.xs,
                    color: theme.colors.mutedForeground,
                    marginLeft: theme.spacing[3],
                  },
                ]}
              >
                {(node.qv ?? 0).toLocaleString()} QV
              </Text>
            </View>
          </View>
          {hasChildren && (
            isExpanded ? (
              <ChevronDown size={20} color={theme.colors.mutedForeground} />
            ) : (
              <ChevronRight size={20} color={theme.colors.mutedForeground} />
            )
          )}
        </View>
      </TouchableOpacity>

      {isExpanded && hasChildren && (
        <View style={{ marginTop: theme.spacing[2] }}>
          {node.children.map((child: any) => (
            <LinearNode key={child.id} node={child} theme={theme} level={level + 1} />
          ))}
        </View>
      )}
    </View>
  );
}

export function StructureScreen() {
  const theme = useTheme();
  const t = useT();
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('tree');
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['root']));
  const [treeData, setTreeData] = useState<DisplayTreeNode | null>(null);
  const [volumeData, setVolumeData] = useState<VolumeResponse | null>(null);
  const [downlineItems, setDownlineItems] = useState<DownlineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;

    try {
      // Fetch tree data — API returns { tree: rootNode, left_volume, ... }
      const treeResult = await treeService.getTree(user.id, 3);
      if (!('error' in treeResult)) {
        const transformed = transformTreeNode(treeResult.tree);
        setTreeData(transformed);
      }

      // Fetch volume data
      const volumeResult = await treeService.getVolumes(user.id);
      if (!('error' in volumeResult)) {
        setVolumeData(volumeResult.volumes);
      }

      // Fetch downline for linear view
      const downlineResult = await treeService.getDownline(user.id, 10);
      if (!('error' in downlineResult)) {
        setDownlineItems(downlineResult.downline.items);
      }
    } catch (error) {
      console.error('Error fetching tree data:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expanded);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpanded(newExpanded);
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1000000) return `${(volume / 1000000).toFixed(1)}M`;
    if (volume >= 1000) return `${(volume / 1000).toFixed(0)}K`;
    return volume.toString();
  };

  const totalPartners = volumeData ? volumeData.total_members : 0;
  const totalVolume = volumeData ? volumeData.total_volume : 0;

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
          {t.structure.title}
        </Text>

        {/* Search */}
        <GlassInput
          placeholder={t.structure.searchPlaceholder}
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon={<Search size={18} color={theme.colors.mutedForeground} />}
          containerStyle={{ marginBottom: theme.spacing[4] }}
        />

        {/* Stats */}
        <View style={styles.statsRow}>
          <GradientCard style={{ flex: 1, marginRight: theme.spacing[2] }}>
            <View style={styles.statContent}>
              <Users size={18} color={theme.colors.goldForeground} />
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.regular,
                    fontSize: theme.fontSizes.xs,
                    color: theme.colors.mutedForeground,
                    marginLeft: theme.spacing[2],
                  },
                ]}
              >
                {t.structure.totalPartners}
              </Text>
            </View>
            <Text
              style={[
                {
                  fontFamily: theme.fonts.bold,
                  fontSize: theme.fontSizes['2xl'],
                  color: theme.colors.foreground,
                  marginTop: theme.spacing[2],
                },
              ]}
            >
              {totalPartners}
            </Text>
          </GradientCard>

          <GradientCard style={{ flex: 1, marginLeft: theme.spacing[2] }}>
            <View style={styles.statContent}>
              <TrendingUp size={18} color={theme.semantic.success} />
              <Text
                style={[
                  {
                    fontFamily: theme.fonts.regular,
                    fontSize: theme.fontSizes.xs,
                    color: theme.colors.mutedForeground,
                    marginLeft: theme.spacing[2],
                  },
                ]}
              >
                {t.structure.totalVolume}
              </Text>
            </View>
            <Text
              style={[
                {
                  fontFamily: theme.fonts.bold,
                  fontSize: theme.fontSizes['2xl'],
                  color: theme.colors.foreground,
                  marginTop: theme.spacing[2],
                },
              ]}
            >
              {formatVolume(totalVolume)}
            </Text>
            <Text
              style={[
                {
                  fontFamily: theme.fonts.regular,
                  fontSize: 10,
                  color: theme.colors.mutedForeground,
                },
              ]}
            >
              QV
            </Text>
          </GradientCard>
        </View>

        {/* Tabs */}
        <Tabs
          tabs={[
            { key: 'tree', label: t.structure.binaryTree },
            { key: 'linear', label: t.structure.linear },
          ]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          style={{ marginVertical: theme.spacing[4] }}
        />

        {/* Content */}
        {loading ? (
          <View style={{ alignItems: 'center', padding: 40 }}>
            <ActivityIndicator size="large" color={theme.colors.goldForeground} />
            <Text style={{ marginTop: 12, color: theme.colors.mutedForeground }}>
              {t.structure.loading}
            </Text>
          </View>
        ) : activeTab === 'tree' ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingVertical: theme.spacing[4] }}
          >
            {treeData ? (
              <TreeNodeComponent
                node={treeData}
                theme={theme}
                expanded={expanded}
                toggleExpanded={toggleExpanded}
              />
            ) : (
              <View style={{ padding: 20 }}>
                <Text style={{ color: theme.colors.mutedForeground }}>
                  {t.structure.noData}
                </Text>
              </View>
            )}
          </ScrollView>
        ) : (
          <View>
            {downlineItems.length === 0 ? (
              <View style={{ alignItems: 'center', padding: 40 }}>
                <Text style={{ color: theme.colors.mutedForeground }}>{t.structure.noPartners}</Text>
              </View>
            ) : (
              downlineItems.filter((item) => {
                if (!searchQuery.trim()) return true;
                const q = searchQuery.toLowerCase();
                return (item.fio || '').toLowerCase().includes(q) || (item.login || '').toLowerCase().includes(q);
              }).map((item) => (
                <LinearNode
                  key={item.id}
                  node={{
                    id: item.id.toString(),
                    name: item.fio || item.login,
                    rank: item.rang,
                    qv: 0,
                    registeredAt: '',
                    status: item.type === 1 ? 'leader' : 'client',
                    children: [],
                  }}
                  theme={theme}
                  level={item.depth - 1}
                />
              ))
            )}
          </View>
        )}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  treeNodeContainer: {
    alignItems: 'center',
  },
  treeNode: {
    alignItems: 'center',
  },
  connectorLine: {
    width: 2,
    height: 16,
    marginVertical: 4,
  },
  childrenContainer: {
    alignItems: 'center',
  },
  childrenRow: {
    flexDirection: 'row',
    gap: 32,
  },
  emptyNode: {
    width: 80,
    height: 80,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  linearNodeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linearNodeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  linearNodeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
