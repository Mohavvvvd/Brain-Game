import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  StatusBar,
  ScrollView,
  Share,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import {
  ArrowLeft,
  Hand,
  Target,
  Zap,
  BarChart3,
  Trophy,
  Clock,
  AlertCircle,
  Share2,
  RotateCcw,
  Menu,
  TrendingUp,
  Award
} from 'lucide-react-native';

type ReflexGameProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'ReflexGame'>;
};

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type GamePhase = 'menu' | 'ready' | 'waiting' | 'tap' | 'result' | 'stats';

export default function ReflexGame({ navigation }: ReflexGameProps) {
  const [gamePhase, setGamePhase] = useState<GamePhase>('menu');
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<number[]>([]);
  const [bestTime, setBestTime] = useState<number | null>(null);
  const [tooEarly, setTooEarly] = useState(false);
  
  const startTimeRef = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadBestTime();
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const loadBestTime = async () => {
    try {
      const saved = await AsyncStorage.getItem('reflexBestTime');
      if (saved) {
        setBestTime(parseInt(saved));
      }
    } catch (error) {
      console.log('Error loading best time:', error);
    }
  };

  const saveBestTime = async (time: number) => {
    try {
      await AsyncStorage.setItem('reflexBestTime', time.toString());
    } catch (error) {
      console.log('Error saving best time:', error);
    }
  };

  const startRound = useCallback(() => {
    setTooEarly(false);
    setGamePhase('ready');
    scaleAnim.setValue(0);
    
    setTimeout(() => {
      setGamePhase('waiting');
      
      const delay = 2000 + Math.random() * 3000;
      
      timeoutRef.current = setTimeout(() => {
        startTimeRef.current = Date.now();
        setGamePhase('tap');
        
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }).start();

        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.1,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 500,
              useNativeDriver: true,
            }),
          ])
        ).start();
      }, delay);
    }, 1000);
  }, []);

  const handleTap = useCallback(() => {
    if (gamePhase === 'waiting') {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setTooEarly(true);
      setGamePhase('result');
      setTimeout(() => {
        setGamePhase('ready');
        setTimeout(startRound, 500);
      }, 2000);
      return;
    }

    if (gamePhase === 'tap') {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
      
      const endTime = Date.now();
      const reaction = endTime - startTimeRef.current;
      
      setReactionTime(reaction);
      const newAttempts = [...attempts, reaction];
      setAttempts(newAttempts);
      
      if (bestTime === null || reaction < bestTime) {
        setBestTime(reaction);
        saveBestTime(reaction);
      }
      
      setGamePhase('result');
    }
  }, [gamePhase, attempts, bestTime]);

  const continueGame = useCallback(() => {
    setReactionTime(null);
    startRound();
  }, [startRound]);

  const viewStats = useCallback(() => {
    setGamePhase('stats');
  }, []);

  const resetGame = useCallback(() => {
    setAttempts([]);
    setReactionTime(null);
    setGamePhase('menu');
  }, []);

  const shareScore = async () => {
    if (bestTime === null) return;
    const text = `⚡ Mon meilleur temps de réaction: ${bestTime}ms sur Reflex! Peux-tu faire mieux? 👆`;
    try {
      await Share.share({ message: text });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  const getAverageTime = () => {
    if (attempts.length === 0) return 0;
    const sum = attempts.reduce((a, b) => a + b, 0);
    return Math.round(sum / attempts.length);
  };

  const getRating = (time: number) => {
    if (time < 200) return { text: 'NINJA!', color: '#FFD700', icon: Award };
    if (time < 250) return { text: 'RAPIDE!', color: '#10B981', icon: Zap };
    if (time < 300) return { text: 'Bien!', color: '#0EA5E9', icon: Trophy };
    if (time < 350) return { text: 'Pas mal', color: '#F97316', icon: Target };
    return { text: 'À améliorer', color: '#FF3366', icon: TrendingUp };
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      
      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        activeOpacity={0.7}
      >
        <ArrowLeft color="#fff" size={20} strokeWidth={2.5} />
        <Text style={styles.backButtonText}>Retour</Text>
      </TouchableOpacity>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Hand color="#0EA5E9" size={48} strokeWidth={2.5} />
            <Text style={styles.title}>REFLEX</Text>
            <Hand color="#0EA5E9" size={48} strokeWidth={2.5} />
          </View>
          <Text style={styles.subtitle}>Mesure tes réflexes en millisecondes</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Target color="#38BDF8" size={16} strokeWidth={2.5} />
            <Text style={styles.statLabel}>ESSAIS</Text>
            <Text style={styles.statValue}>{attempts.length}</Text>
          </View>
          
          <View style={styles.statCard}>
            <Zap color="#38BDF8" size={16} strokeWidth={2.5} />
            <Text style={styles.statLabel}>RECORD</Text>
            <Text style={styles.statValue}>
              {bestTime !== null ? `${bestTime}ms` : '-'}
            </Text>
          </View>
          
          <View style={styles.statCard}>
            <BarChart3 color="#38BDF8" size={16} strokeWidth={2.5} />
            <Text style={styles.statLabel}>MOYENNE</Text>
            <Text style={styles.statValue}>
              {attempts.length > 0 ? `${getAverageTime()}ms` : '-'}
            </Text>
          </View>
        </View>

        {/* Game Area */}
        <View style={styles.gameArea}>
          {/* Menu */}
          {gamePhase === 'menu' && (
            <View style={styles.menuScreen}>
              <Text style={styles.menuTitle}>Prêt?</Text>
              
              <View style={styles.instructionsBox}>
                <View style={styles.instructionRow}>
                  <Clock color="#38BDF8" size={20} strokeWidth={2.5} />
                  <Text style={styles.instructionText}>
                    Attends que la cible apparaisse
                  </Text>
                </View>
                <View style={styles.instructionRow}>
                  <Hand color="#38BDF8" size={20} strokeWidth={2.5} />
                  <Text style={styles.instructionText}>
                    Tape dessus le plus vite possible
                  </Text>
                </View>
                <View style={styles.instructionRow}>
                  <AlertCircle color="#38BDF8" size={20} strokeWidth={2.5} />
                  <Text style={styles.instructionText}>
                    Ne tape pas trop tôt!
                  </Text>
                </View>
                <View style={styles.instructionRow}>
                  <Trophy color="#38BDF8" size={20} strokeWidth={2.5} />
                  <Text style={styles.instructionText}>
                    Bats ton record!
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.playButton}
                onPress={startRound}
                activeOpacity={0.8}
              >
                <Zap color="#fff" size={24} strokeWidth={2.5} />
                <Text style={styles.playButtonText}>COMMENCER</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Ready */}
          {gamePhase === 'ready' && (
            <View style={styles.readyScreen}>
              <Text style={styles.readyText}>Prépare-toi...</Text>
              <Target color="#FFD700" size={80} strokeWidth={2} />
            </View>
          )}

          {/* Waiting */}
          {gamePhase === 'waiting' && (
            <TouchableOpacity
              style={styles.waitingScreen}
              onPress={handleTap}
              activeOpacity={1}
            >
              <Text style={styles.waitingText}>Attends...</Text>
              <Clock color="#EF4444" size={80} strokeWidth={2} />
              <Text style={styles.waitingSubText}>
                (Ne tape pas encore!)
              </Text>
            </TouchableOpacity>
          )}

          {/* Tap */}
          {gamePhase === 'tap' && (
            <TouchableOpacity
              style={styles.tapScreen}
              onPress={handleTap}
              activeOpacity={0.8}
            >
              <Animated.View
                style={[
                  styles.target,
                  {
                    transform: [
                      { scale: scaleAnim },
                      { scale: pulseAnim },
                    ],
                  },
                ]}
              >
                <Hand color="#fff" size={48} strokeWidth={3} />
                <Text style={styles.targetText}>TAP!</Text>
              </Animated.View>
            </TouchableOpacity>
          )}

          {/* Result */}
          {gamePhase === 'result' && (
            <View style={styles.resultScreen}>
              {tooEarly ? (
                <>
                  <AlertCircle color="#EF4444" size={80} strokeWidth={2} />
                  <Text style={styles.tooEarlyText}>Trop tôt!</Text>
                  <Text style={styles.tooEarlySubText}>
                    Attends que la cible apparaisse
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.resultLabel}>Temps de réaction</Text>
                  <Text
                    style={[
                      styles.resultTime,
                      { color: getRating(reactionTime!).color },
                    ]}
                  >
                    {reactionTime}ms
                  </Text>
                  <View style={styles.ratingRow}>
                    {React.createElement(getRating(reactionTime!).icon, { 
                      color: getRating(reactionTime!).color, 
                      size: 28,
                      strokeWidth: 2.5 
                    })}
                    <Text style={styles.resultRating}>
                      {getRating(reactionTime!).text}
                    </Text>
                  </View>

                  {reactionTime !== null && reactionTime === bestTime && attempts.length > 1 && (
                    <View style={styles.newRecordRow}>
                      <Trophy color="#FFD700" size={24} strokeWidth={2.5} />
                      <Text style={styles.newRecordText}>Nouveau record!</Text>
                    </View>
                  )}

                  <View style={styles.resultButtons}>
                    <TouchableOpacity
                      style={styles.continueButton}
                      onPress={continueGame}
                      activeOpacity={0.8}
                    >
                      <RotateCcw color="#fff" size={20} strokeWidth={2.5} />
                      <Text style={styles.continueButtonText}>
                        Réessayer
                      </Text>
                    </TouchableOpacity>

                    {attempts.length >= 3 && (
                      <TouchableOpacity
                        style={styles.statsButton}
                        onPress={viewStats}
                        activeOpacity={0.8}
                      >
                        <BarChart3 color="#fff" size={20} strokeWidth={2.5} />
                        <Text style={styles.statsButtonText}>Stats</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </>
              )}
            </View>
          )}

          {/* Stats Screen */}
          {gamePhase === 'stats' && (
            <View style={styles.statsScreen}>
              <Text style={styles.statsTitle}>Statistiques</Text>
              
              <View style={styles.statBox}>
                <Trophy color="#FFD700" size={24} strokeWidth={2.5} />
                <View style={styles.statBoxContent}>
                  <Text style={styles.statBoxLabel}>Meilleur temps</Text>
                  <Text style={styles.statBoxValue}>
                    {bestTime !== null ? `${bestTime}ms` : '-'}
                  </Text>
                </View>
              </View>

              <View style={styles.statBox}>
                <BarChart3 color="#38BDF8" size={24} strokeWidth={2.5} />
                <View style={styles.statBoxContent}>
                  <Text style={styles.statBoxLabel}>Temps moyen</Text>
                  <Text style={styles.statBoxValue}>{getAverageTime()}ms</Text>
                </View>
              </View>

              <View style={styles.statBox}>
                <Target color="#0EA5E9" size={24} strokeWidth={2.5} />
                <View style={styles.statBoxContent}>
                  <Text style={styles.statBoxLabel}>Nombre d'essais</Text>
                  <Text style={styles.statBoxValue}>{attempts.length}</Text>
                </View>
              </View>

              <View style={styles.attemptsBox}>
                <Text style={styles.attemptsTitle}>Derniers essais:</Text>
                <ScrollView style={styles.attemptsList}>
                  {[...attempts].reverse().slice(0, 10).map((time, index) => (
                    <View key={index} style={styles.attemptItem}>
                      <Text style={styles.attemptNumber}>
                        #{attempts.length - index}
                      </Text>
                      <Text
                        style={[
                          styles.attemptTime,
                          { color: getRating(time).color },
                        ]}
                      >
                        {time}ms
                      </Text>
                      {React.createElement(getRating(time).icon, { 
                        color: getRating(time).color, 
                        size: 16,
                        strokeWidth: 2.5 
                      })}
                    </View>
                  ))}
                </ScrollView>
              </View>

              <TouchableOpacity
                style={styles.shareButton}
                onPress={shareScore}
                activeOpacity={0.8}
              >
                <Share2 color="#fff" size={20} strokeWidth={2.5} />
                <Text style={styles.shareButtonText}>Partager</Text>
              </TouchableOpacity>

              <View style={styles.statsButtons}>
                <TouchableOpacity
                  style={styles.continueButton}
                  onPress={continueGame}
                  activeOpacity={0.8}
                >
                  <RotateCcw color="#fff" size={20} strokeWidth={2.5} />
                  <Text style={styles.continueButtonText}>
                    Continuer
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.resetButton}
                  onPress={resetGame}
                  activeOpacity={0.8}
                >
                  <Menu color="#fff" size={20} strokeWidth={2.5} />
                  <Text style={styles.resetButtonText}>Menu</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 110,
    paddingBottom: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 56,
    fontWeight: '900',
    color: '#0EA5E9',
    letterSpacing: -2,
  },
  subtitle: {
    fontSize: 18,
    color: '#38BDF8',
    fontWeight: '700',
    marginTop: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#38BDF8',
  },
  gameArea: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    minHeight: 500,
  },
  menuScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuTitle: {
    fontSize: 48,
    fontWeight: '900',
    color: '#0EA5E9',
    marginBottom: 32,
  },
  instructionsBox: {
    backgroundColor: 'rgba(14, 165, 233, 0.1)',
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(14, 165, 233, 0.3)',
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  instructionText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
    flexShrink: 1,
  },
  playButton: {
    backgroundColor: '#0EA5E9',
    paddingHorizontal: 48,
    paddingVertical: 20,
    borderRadius: 50,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  playButtonText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#fff',
  },
  readyScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  readyText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFD700',
  },
  waitingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 20,
    gap: 20,
  },
  waitingText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#EF4444',
  },
  waitingSubText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '600',
  },
  tapScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 20,
  },
  target: {
    backgroundColor: '#10B981',
    width: 200,
    height: 200,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 10,
    gap: 8,
  },
  targetText: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
  },
  resultScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tooEarlyText: {
    fontSize: 36,
    fontWeight: '900',
    color: '#EF4444',
    marginTop: 16,
    marginBottom: 12,
  },
  tooEarlySubText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  resultLabel: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
    marginBottom: 12,
  },
  resultTime: {
    fontSize: 72,
    fontWeight: '900',
    marginBottom: 16,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  resultRating: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  newRecordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  newRecordText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFD700',
  },
  resultButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  continueButton: {
    backgroundColor: '#0EA5E9',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 50,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#fff',
  },
  statsButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statsButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  statsScreen: {
    flex: 1,
  },
  statsTitle: {
    fontSize: 36,
    fontWeight: '900',
    color: '#0EA5E9',
    marginBottom: 24,
    textAlign: 'center',
  },
  statBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  statBoxContent: {
    flex: 1,
  },
  statBoxLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
    marginBottom: 4,
  },
  statBoxValue: {
    fontSize: 24,
    fontWeight: '900',
    color: '#38BDF8',
  },
  attemptsBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  attemptsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  attemptsList: {
    maxHeight: 200,
  },
  attemptItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    gap: 12,
  },
  attemptNumber: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '600',
  },
  attemptTime: {
    fontSize: 16,
    fontWeight: '800',
    flex: 1,
  },
  shareButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 16,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  statsButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  resetButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 16,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
});