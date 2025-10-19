import { useAuth } from '@/contexts/AuthContext';
import { apiService } from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native';

interface GameStats {
  totalGames: number;
  averageScore: number;
  bestScore: number;
  worstScore: number;
  totalRounds: number;
  averageOverUnder: number;
  bestOverUnder: number;
  worstOverUnder: number;
  gamesUnderPar: number;
  gamesOverPar: number;
  gamesAtPar: number;
}

interface Game {
  id: number;
  totalScore: number;
  par: number;
  overUnder: number;
  date: string;
}

export default function StatsScreen() {
  const [stats, setStats] = useState<GameStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    // Only load stats if user is authenticated
    if (user) {
      loadStats();
    } else {
      router.replace('/login');
    }
  }, [user]);

  const loadStats = async () => {
    try {
      const games: Game[] = await apiService.getUserGames(user?.id || 0);
      
      if (games.length === 0) {
        setStats({
          totalGames: 0,
          averageScore: 0,
          bestScore: 0,
          worstScore: 0,
          totalRounds: 0,
          averageOverUnder: 0,
          bestOverUnder: 0,
          worstOverUnder: 0,
          gamesUnderPar: 0,
          gamesOverPar: 0,
          gamesAtPar: 0,
        });
        setLoading(false);
        return;
      }

      const overUnders = games.map(game => game.totalScore - game.par);
      const scores = games.map(game => game.totalScore);
      
      const totalGames = games.length;
      const averageScore = scores.reduce((sum, score) => sum + score, 0) / totalGames;
      const bestScore = Math.min(...scores);
      const worstScore = Math.max(...scores);
      const averageOverUnder = overUnders.reduce((sum, overUnder) => sum + overUnder, 0) / totalGames;
      const bestOverUnder = Math.min(...overUnders);
      const worstOverUnder = Math.max(...overUnders);
      
      const gamesUnderPar = overUnders.filter(overUnder => overUnder < 0).length;
      const gamesOverPar = overUnders.filter(overUnder => overUnder > 0).length;
      const gamesAtPar = overUnders.filter(overUnder => overUnder === 0).length;

      setStats({
        totalGames,
        averageScore: Math.round(averageScore * 10) / 10,
        bestScore,
        worstScore,
        totalRounds: totalGames,
        averageOverUnder: Math.round(averageOverUnder * 10) / 10,
        bestOverUnder,
        worstOverUnder,
        gamesUnderPar,
        gamesOverPar,
        gamesAtPar,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to load statistics');
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const StatCard = ({ title, value, icon, color = '#1e3c72' }: {
    title: string;
    value: string | number;
    icon: string;
    color?: string;
  }) => (
    <View style={styles.statCard}>
      <View style={styles.statHeader}>
        <Ionicons name={icon as any} size={24} color={color} />
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading statistics...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Redirecting to login...</Text>
      </View>
    );
  }

  if (!stats || stats.totalGames === 0) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#1e3c72', '#2a5298']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Statistics</Text>
            <Text style={styles.headerSubtitle}>Your golf performance</Text>
          </View>
        </LinearGradient>
        
        <View style={styles.emptyContainer}>
          <Ionicons name="stats-chart" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>No statistics yet</Text>
          <Text style={styles.emptySubtitle}>
            Play some games to see your statistics here
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1e3c72', '#2a5298']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Statistics</Text>
          <Text style={styles.headerSubtitle}>Your golf performance</Text>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Overview Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Games"
              value={stats.totalGames}
              icon="golf"
              color="#1e3c72"
            />
            <StatCard
              title="Average Score"
              value={stats.averageScore}
              icon="trophy"
              color="#4CAF50"
            />
            <StatCard
              title="Best Score"
              value={stats.bestScore}
              icon="star"
              color="#FF9800"
            />
            <StatCard
              title="Worst Score"
              value={stats.worstScore}
              icon="trending-down"
              color="#F44336"
            />
          </View>
        </View>

        {/* Over/Under Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Over/Under Par</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Average"
              value={`${stats.averageOverUnder > 0 ? '+' : ''}${stats.averageOverUnder}`}
              icon="trending-up"
              color={stats.averageOverUnder > 0 ? '#F44336' : stats.averageOverUnder < 0 ? '#4CAF50' : '#2196F3'}
            />
            <StatCard
              title="Best Round"
              value={`${stats.bestOverUnder > 0 ? '+' : ''}${stats.bestOverUnder}`}
              icon="medal"
              color="#4CAF50"
            />
            <StatCard
              title="Worst Round"
              value={`${stats.worstOverUnder > 0 ? '+' : ''}${stats.worstOverUnder}`}
              icon="warning"
              color="#F44336"
            />
          </View>
        </View>

        {/* Performance Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance Breakdown</Text>
          <View style={styles.performanceContainer}>
            <View style={styles.performanceItem}>
              <View style={styles.performanceHeader}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                <Text style={styles.performanceLabel}>Under Par</Text>
              </View>
              <Text style={styles.performanceValue}>{stats.gamesUnderPar}</Text>
            </View>
            
            <View style={styles.performanceItem}>
              <View style={styles.performanceHeader}>
                <Ionicons name="remove-circle" size={20} color="#2196F3" />
                <Text style={styles.performanceLabel}>At Par</Text>
              </View>
              <Text style={styles.performanceValue}>{stats.gamesAtPar}</Text>
            </View>
            
            <View style={styles.performanceItem}>
              <View style={styles.performanceHeader}>
                <Ionicons name="add-circle" size={20} color="#F44336" />
                <Text style={styles.performanceLabel}>Over Par</Text>
              </View>
              <Text style={styles.performanceValue}>{stats.gamesOverPar}</Text>
            </View>
          </View>
        </View>

        {/* Progress Chart Placeholder */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Progress</Text>
          <View style={styles.chartPlaceholder}>
            <Ionicons name="bar-chart" size={40} color="#ccc" />
            <Text style={styles.chartPlaceholderText}>Progress chart coming soon</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#e0e0e0',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '48%',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statTitle: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  performanceContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  performanceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  performanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  performanceLabel: {
    fontSize: 16,
    color: '#333',
    marginLeft: 8,
  },
  performanceValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  chartPlaceholder: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartPlaceholderText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 20,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    lineHeight: 24,
  },
});
