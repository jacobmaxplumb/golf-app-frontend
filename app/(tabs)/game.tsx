import { useAuth } from '@/contexts/AuthContext';
import { apiService } from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

interface Hole {
  holeNumber: number;
  par: number;
  yardage: number;
  handicap: number;
  description: string;
}

interface GolfCourse {
  id: number;
  name: string;
  par: number;
  holes: Hole[];
}

interface GameState {
  currentHole: number;
  scores: { [holeNumber: number]: number };
  totalScore: number;
  overUnder: number;
}

export default function GameScreen() {
  const { courseId, courseName } = useLocalSearchParams();
  const { user } = useAuth();
  const [course, setCourse] = useState<GolfCourse | null>(null);
  const [gameState, setGameState] = useState<GameState>({
    currentHole: 1,
    scores: {},
    totalScore: 0,
    overUnder: 0,
  });
  const [currentScore, setCurrentScore] = useState(0);
  const [showHoleModal, setShowHoleModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Only load course if user is authenticated
    if (user && courseId) {
      loadCourse();
    } else if (!user) {
      router.replace('/login');
    }
  }, [user, courseId]);

  useEffect(() => {
    calculateTotals();
  }, [gameState.scores]);

  const loadCourse = async () => {
    try {
      const data = await apiService.getGolfCourse(parseInt(courseId as string));
      setCourse(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load course data');
      console.error('Error loading course:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    const totalScore = Object.values(gameState.scores).reduce((sum, score) => sum + score, 0);
    const totalPar = course ? course.holes.reduce((sum, hole) => sum + hole.par, 0) : 0;
    const overUnder = totalScore - totalPar;
    
    setGameState(prev => ({
      ...prev,
      totalScore,
      overUnder,
    }));
  };

  const incrementScore = () => {
    setCurrentScore(prev => prev + 1);
  };

  const decrementScore = () => {
    if (currentScore > 0) {
      setCurrentScore(prev => prev - 1);
    }
  };

  const saveHoleScore = () => {
    const newScores = {
      ...gameState.scores,
      [gameState.currentHole]: currentScore,
    };
    
    setGameState(prev => ({
      ...prev,
      scores: newScores,
    }));
    
    setCurrentScore(0);
    setShowHoleModal(false);
    
    if (gameState.currentHole < (course?.holes.length || 18)) {
      setGameState(prev => ({
        ...prev,
        currentHole: prev.currentHole + 1,
      }));
    } else {
      // Game finished
      finishGame();
    }
  };

  const finishGame = async () => {
    try {
      const gameData = {
        userId: user?.id,
        courseId: parseInt(courseId as string),
        date: new Date().toISOString(),
        totalScore: gameState.totalScore,
        par: course?.par,
        holes: Object.entries(gameState.scores).map(([holeNumber, score]) => ({
          holeNumber: parseInt(holeNumber),
          par: course?.holes.find(h => h.holeNumber === parseInt(holeNumber))?.par || 0,
          score,
        })),
      };

      await apiService.createGame(gameData);
      
      Alert.alert(
        'Game Complete!',
        `Final Score: ${gameState.totalScore}\nOver/Under: ${gameState.overUnder > 0 ? '+' : ''}${gameState.overUnder}`,
        [
          { text: 'View Stats', onPress: () => router.push('/(tabs)/stats') },
          { text: 'New Game', onPress: () => router.push('/(tabs)') }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to save game');
    }
  };

  const getCurrentHole = () => {
    return course?.holes.find(hole => hole.holeNumber === gameState.currentHole);
  };

  const getScoreColor = (score: number, par: number) => {
    if (score === 0) return '#666';
    if (score < par) return '#4CAF50'; // Under par
    if (score === par) return '#2196F3'; // Par
    if (score === par + 1) return '#FF9800'; // Bogey
    return '#F44336'; // Double bogey or worse
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading game...</Text>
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

  if (!courseId) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>No course selected</Text>
      </View>
    );
  }

  if (!course) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Course not found</Text>
      </View>
    );
  }

  const currentHole = getCurrentHole();
  const isGameComplete = gameState.currentHole > course.holes.length;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1e3c72', '#2a5298']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.courseName}>{courseName}</Text>
            <Text style={styles.gameInfo}>
              Hole {gameState.currentHole} of {course.holes.length}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content}>
        {/* Score Summary */}
        <View style={styles.scoreSummary}>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Total Score</Text>
            <Text style={styles.scoreValue}>{gameState.totalScore}</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Over/Under</Text>
            <Text style={[
              styles.scoreValue,
              { color: gameState.overUnder > 0 ? '#F44336' : gameState.overUnder < 0 ? '#4CAF50' : '#2196F3' }
            ]}>
              {gameState.overUnder > 0 ? '+' : ''}{gameState.overUnder}
            </Text>
          </View>
        </View>

        {/* Current Hole Info */}
        {currentHole && !isGameComplete && (
          <View style={styles.holeInfo}>
            <Text style={styles.holeTitle}>Hole {currentHole.holeNumber}</Text>
            <View style={styles.holeDetails}>
              <View style={styles.holeDetail}>
                <Ionicons name="flag" size={20} color="#666" />
                <Text style={styles.holeDetailText}>Par {currentHole.par}</Text>
              </View>
              <View style={styles.holeDetail}>
                <Ionicons name="resize" size={20} color="#666" />
                <Text style={styles.holeDetailText}>{currentHole.yardage} yards</Text>
              </View>
              <View style={styles.holeDetail}>
                <Ionicons name="trophy" size={20} color="#666" />
                <Text style={styles.holeDetailText}>Handicap {currentHole.handicap}</Text>
              </View>
            </View>
            <Text style={styles.holeDescription}>{currentHole.description}</Text>
          </View>
        )}

        {/* Score Counter */}
        {!isGameComplete && (
          <View style={styles.scoreCounter}>
            <Text style={styles.scoreCounterTitle}>Current Score</Text>
            <View style={styles.scoreCounterControls}>
              <TouchableOpacity
                style={styles.scoreButton}
                onPress={decrementScore}
                disabled={currentScore === 0}
              >
                <Ionicons name="remove" size={24} color="#fff" />
              </TouchableOpacity>
              
              <Text style={styles.currentScore}>{currentScore}</Text>
              
              <TouchableOpacity
                style={styles.scoreButton}
                onPress={incrementScore}
              >
                <Ionicons name="add" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveHoleScore}
              disabled={currentScore === 0}
            >
              <Text style={styles.saveButtonText}>Save Hole</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Scorecard */}
        <View style={styles.scorecard}>
          <Text style={styles.scorecardTitle}>Scorecard</Text>
          <View style={styles.scorecardHeader}>
            <Text style={styles.scorecardHeaderText}>Hole</Text>
            <Text style={styles.scorecardHeaderText}>Par</Text>
            <Text style={styles.scorecardHeaderText}>Score</Text>
          </View>
          
          {course.holes.map((hole) => (
            <View key={hole.holeNumber} style={styles.scorecardRow}>
              <Text style={styles.scorecardHole}>{hole.holeNumber}</Text>
              <Text style={styles.scorecardPar}>{hole.par}</Text>
              <Text style={[
                styles.scorecardScore,
                { color: getScoreColor(gameState.scores[hole.holeNumber] || 0, hole.par) }
              ]}>
                {gameState.scores[hole.holeNumber] || '-'}
              </Text>
            </View>
          ))}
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  errorText: {
    fontSize: 18,
    color: '#666',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 15,
    padding: 5,
  },
  headerInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  gameInfo: {
    fontSize: 14,
    color: '#e0e0e0',
    marginTop: 2,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  scoreSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  scoreItem: {
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  holeInfo: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  holeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  holeDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  holeDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  holeDetailText: {
    fontSize: 14,
    color: '#666',
  },
  holeDescription: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  scoreCounter: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  scoreCounterTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  scoreCounterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  scoreButton: {
    backgroundColor: '#1e3c72',
    borderRadius: 25,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentScore: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 30,
    minWidth: 60,
    textAlign: 'center',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingHorizontal: 30,
    paddingVertical: 12,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  scorecard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  scorecardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  scorecardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginBottom: 10,
  },
  scorecardHeaderText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    flex: 1,
    textAlign: 'center',
  },
  scorecardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  scorecardHole: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  scorecardPar: {
    fontSize: 14,
    color: '#666',
    flex: 1,
    textAlign: 'center',
  },
  scorecardScore: {
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
});
