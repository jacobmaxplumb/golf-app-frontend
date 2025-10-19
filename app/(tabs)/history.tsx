import { useAuth } from '@/contexts/AuthContext';
import { apiService } from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface Game {
  id: number;
  courseId: number;
  date: string;
  totalScore: number;
  par: number;
  courseName?: string;
  overUnder: number;
}

export default function HistoryScreen() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    // Only load games if user is authenticated
    if (user) {
      loadGames();
    } else {
      router.replace('/login');
    }
  }, [user]);

  const loadGames = async () => {
    try {
      const data = await apiService.getUserGames(user?.id || 0);
      
      // Fetch course names for each game
      const gamesWithCourseNames = await Promise.all(
        data.map(async (game: Game) => {
          try {
            const course = await apiService.getGolfCourse(game.courseId);
            return {
              ...game,
              courseName: course.name,
              overUnder: game.totalScore - game.par,
            };
          } catch (error) {
            return {
              ...game,
              courseName: 'Unknown Course',
              overUnder: game.totalScore - game.par,
            };
          }
        })
      );
      
      // Sort by date (newest first)
      const sortedGames = gamesWithCourseNames.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      
      setGames(sortedGames);
    } catch (error) {
      Alert.alert('Error', 'Failed to load game history');
      console.error('Error loading games:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadGames();
    setRefreshing(false);
  };

  const deleteGame = async (gameId: number) => {
    Alert.alert(
      'Delete Game',
      'Are you sure you want to delete this game?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.deleteGame(gameId);
              setGames(games.filter(game => game.id !== gameId));
            } catch (error) {
              Alert.alert('Error', 'Failed to delete game');
            }
          }
        }
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getScoreColor = (overUnder: number) => {
    if (overUnder < 0) return '#4CAF50'; // Under par
    if (overUnder === 0) return '#2196F3'; // Par
    if (overUnder <= 5) return '#FF9800'; // Over par
    return '#F44336'; // Way over par
  };

  const renderGame = ({ item }: { item: Game }) => (
    <View style={styles.gameCard}>
      <View style={styles.gameHeader}>
        <View style={styles.gameInfo}>
          <Text style={styles.courseName}>{item.courseName}</Text>
          <Text style={styles.gameDate}>{formatDate(item.date)}</Text>
        </View>
        <TouchableOpacity
          onPress={() => deleteGame(item.id)}
          style={styles.deleteButton}
        >
          <Ionicons name="trash" size={20} color="#F44336" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.gameScores}>
        <View style={styles.scoreItem}>
          <Text style={styles.scoreLabel}>Total Score</Text>
          <Text style={styles.scoreValue}>{item.totalScore}</Text>
        </View>
        <View style={styles.scoreItem}>
          <Text style={styles.scoreLabel}>Par</Text>
          <Text style={styles.scoreValue}>{item.par}</Text>
        </View>
        <View style={styles.scoreItem}>
          <Text style={styles.scoreLabel}>Over/Under</Text>
          <Text style={[
            styles.scoreValue,
            { color: getScoreColor(item.overUnder) }
          ]}>
            {item.overUnder > 0 ? '+' : ''}{item.overUnder}
          </Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading history...</Text>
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

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1e3c72', '#2a5298']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Game History</Text>
          <Text style={styles.headerSubtitle}>
            {games.length} {games.length === 1 ? 'game' : 'games'} played
          </Text>
        </View>
      </LinearGradient>

      {games.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="golf" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>No games yet</Text>
          <Text style={styles.emptySubtitle}>
            Start playing to see your game history here
          </Text>
        </View>
      ) : (
        <FlatList
          data={games}
          renderItem={renderGame}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.gamesList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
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
  gamesList: {
    padding: 20,
  },
  gameCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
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
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  gameInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  gameDate: {
    fontSize: 14,
    color: '#666',
  },
  deleteButton: {
    padding: 5,
  },
  gameScores: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  scoreItem: {
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  scoreValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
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
