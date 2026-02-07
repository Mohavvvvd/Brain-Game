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
  Zap,
  Flame,
  Trophy,
  Target,
  Share2,
  RotateCcw,
  Menu,
  Play,
  Sparkles,
  Crown,
  Star,
  Award
} from 'lucide-react-native';

type SpeedyGameProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'SpeedyGame'>;
};

interface Circle {
  id: string;
  color: GameColor;
  x: number;
  y: number;
  size: number;
  isCorrect: boolean;
}

interface GameColor {
  name: string;
  hex: string;
}

interface GameState {
  score: number;
  combo: number;
  highScore: number;
  targetColor: GameColor | null;
  currentTime: number;
  isPlaying: boolean;
  circles: Circle[];
  gamePhase: 'menu' | 'playing' | 'gameOver';
}

const COLORS: GameColor[] = [
  { name: 'Electric', hex: '#00FF88' },
  { name: 'Blaze', hex: '#FF3366' },
  { name: 'Thunder', hex: '#FFD700' },
  { name: 'Frost', hex: '#00D4FF' }
];

const GAME_CONFIG = {
  initialTime: 3000,
  minTime: 800,
  timeDecrement: 100,
  circlesPerRound: 5,
  circleSize: { min: 60, max: 100 }
};

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function SpeedyGame({ navigation }: SpeedyGameProps) {
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    combo: 0,
    highScore: 0,
    targetColor: null,
    currentTime: GAME_CONFIG.initialTime,
    isPlaying: false,
    circles: [],
    gamePhase: 'menu'
  });

  const [timeRemaining, setTimeRemaining] = useState(100);
  const [showCombo, setShowCombo] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const roundStartTimeRef = useRef<number>(0);
  const timerBarAnim = useRef(new Animated.Value(100)).current;
  const comboAnim = useRef(new Animated.Value(0)).current;

  const GAME_AREA_HEIGHT = SCREEN_HEIGHT * 0.6;
  const GAME_AREA_WIDTH = SCREEN_WIDTH - 32;

  useEffect(() => {
    loadHighScore();
  }, []);

  const loadHighScore = async () => {
    try {
      const saved = await AsyncStorage.getItem('speedyHighScore');
      if (saved) {
        setGameState(prev => ({ ...prev, highScore: parseInt(saved) }));
      }
    } catch (error) {
      console.log('Error loading high score:', error);
    }
  };

  const saveHighScore = async (score: number) => {
    try {
      await AsyncStorage.setItem('speedyHighScore', score.toString());
    } catch (error) {
      console.log('Error saving high score:', error);
    }
  };

  useEffect(() => {
    if (gameState.isPlaying && gameState.gamePhase === 'playing' && gameState.circles.length > 0) {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);

      roundStartTimeRef.current = Date.now();
      const duration = gameState.currentTime;

      Animated.timing(timerBarAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();

      intervalRef.current = setInterval(() => {
        const elapsed = Date.now() - roundStartTimeRef.current;
        const remaining = Math.max(0, duration - elapsed);
        const percentage = (remaining / duration) * 100;
        setTimeRemaining(percentage);

        if (remaining <= 0) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          endGame();
        }
      }, 50);

      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }
  }, [gameState.isPlaying, gameState.gamePhase, gameState.circles.length]);

  const generateCircles = useCallback((): Circle[] => {
    const circles: Circle[] = [];
    const targetColor = COLORS[Math.floor(Math.random() * COLORS.length)];

    const correctCount = Math.random() > 0.6 ? 2 : 1;

    for (let i = 0; i < correctCount; i++) {
      circles.push({
        id: `correct-${i}-${Date.now()}`,
        color: targetColor,
        x: 0,
        y: 0,
        size: 0,
        isCorrect: true
      });
    }

    const wrongColors = COLORS.filter(c => c.name !== targetColor.name);
    while (circles.length < GAME_CONFIG.circlesPerRound) {
      circles.push({
        id: `wrong-${circles.length}-${Date.now()}`,
        color: wrongColors[Math.floor(Math.random() * wrongColors.length)],
        x: 0,
        y: 0,
        size: 0,
        isCorrect: false
      });
    }

    circles.sort(() => Math.random() - 0.5);

    const positioned: Circle[] = [];
    const padding = 10;
    const headerSpace = 140;
    const bottomSpace = 60;
    
    for (const circle of circles) {
      const size = GAME_CONFIG.circleSize.min + 
                   Math.random() * (GAME_CONFIG.circleSize.max - GAME_CONFIG.circleSize.min);
      
      let x = 0, y = 0, attempts = 0;
      let validPosition = false;
      
      while (!validPosition && attempts < 100) {
        x = Math.random() * (GAME_AREA_WIDTH - size - padding * 2) + padding;
        y = Math.random() * (GAME_AREA_HEIGHT - size - headerSpace - bottomSpace) + headerSpace;
        
        validPosition = !positioned.some(p => {
          const dx = p.x + p.size / 2 - (x + size / 2);
          const dy = p.y + p.size / 2 - (y + size / 2);
          const distance = Math.sqrt(dx * dx + dy * dy);
          const minDistance = (p.size + size) / 2 + 10;
          return distance < minDistance;
        });
        
        attempts++;
      }

      positioned.push({ ...circle, x, y, size });
    }

    return positioned;
  }, []);

  const startGame = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);

    const newCircles = generateCircles();
    const targetColor = newCircles.find(c => c.isCorrect)?.color || COLORS[0];

    timerBarAnim.setValue(100);

    setGameState({
      score: 0,
      combo: 0,
      highScore: gameState.highScore,
      currentTime: GAME_CONFIG.initialTime,
      isPlaying: true,
      gamePhase: 'playing',
      circles: newCircles,
      targetColor: targetColor
    });
    
    setTimeRemaining(100);
  }, [generateCircles, gameState.highScore]);

  const nextRound = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    const newCircles = generateCircles();
    const targetColor = newCircles.find(c => c.isCorrect)?.color || COLORS[0];
    
    timerBarAnim.setValue(100);
    
    setGameState(prev => ({ 
      ...prev, 
      circles: newCircles,
      targetColor: targetColor
    }));
    setTimeRemaining(100);
  }, [generateCircles]);

  const endGame = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    setGameState(prev => {
      const newHighScore = Math.max(prev.score, prev.highScore);
      if (newHighScore > prev.highScore) {
        saveHighScore(newHighScore);
      }
      
      return {
        ...prev,
        isPlaying: false,
        gamePhase: 'gameOver',
        highScore: newHighScore,
        circles: []
      };
    });
  }, []);

  const handleCircleClick = useCallback((circle: Circle) => {
    if (!gameState.isPlaying || gameState.gamePhase !== 'playing') return;

    if (circle.isCorrect) {
      const bonusPoints = gameState.combo * 2;
      const newScore = gameState.score + 10 + bonusPoints;
      const newCombo = gameState.combo + 1;

      if (newCombo >= 3) {
        setShowCombo(true);
        Animated.sequence([
          Animated.timing(comboAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(comboAnim, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          })
        ]).start();
        setTimeout(() => setShowCombo(false), 1000);
      }

      const updatedCircles = gameState.circles.filter(c => c.id !== circle.id);
      const remainingCorrect = updatedCircles.filter(c => c.isCorrect).length;

      if (remainingCorrect === 0) {
        const roundsCompleted = Math.floor(newScore / 30);
        const newTime = Math.max(
          GAME_CONFIG.minTime, 
          GAME_CONFIG.initialTime - (roundsCompleted * GAME_CONFIG.timeDecrement)
        );
        
        setGameState(prev => ({
          ...prev,
          score: newScore,
          combo: newCombo,
          currentTime: newTime,
          circles: []
        }));

        setTimeout(() => {
          nextRound();
        }, 300);
      } else {
        setGameState(prev => ({
          ...prev,
          score: newScore,
          combo: newCombo,
          circles: updatedCircles
        }));
      }

    } else {
      endGame();
    }
  }, [gameState, nextRound, endGame]);

  const shareScore = async () => {
    const text = `🚀 J'ai scoré ${gameState.score} points sur Speedy! Peux-tu battre mon score? ⚡`;
    try {
      await Share.share({ message: text });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  const getMessage = () => {
    const score = gameState.score;
    if (score >= 300) return { text: 'LÉGENDE!', icon: Crown };
    if (score >= 200) return { text: 'INCROYABLE!', icon: Star };
    if (score >= 100) return { text: 'EXCELLENT!', icon: Trophy };
    if (score >= 50) return { text: 'Bien joué!', icon: Award };
    return { text: 'Continue!', icon: Target };
  };

  const timerWidth = timerBarAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
      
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
            <Zap color="#FFD700" size={48} strokeWidth={2.5} />
            <Text style={styles.title}>SPEEDY</Text>
            <Zap color="#FFD700" size={48} strokeWidth={2.5} />
          </View>
          <Text style={styles.subtitle}>Réflexes × Vitesse × Précision</Text>
        </View>

        {/* Stats Bar */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Flame color="#FFD700" size={16} strokeWidth={2.5} />
            <Text style={styles.statLabel}>SCORE</Text>
            <Text style={styles.statValue}>{gameState.score}</Text>
          </View>
          
          <View style={styles.statCard}>
            <Trophy color="#FFD700" size={16} strokeWidth={2.5} />
            <Text style={styles.statLabel}>RECORD</Text>
            <Text style={styles.statValue}>{gameState.highScore}</Text>
          </View>
          
          <View style={styles.statCard}>
            <Zap color="#FFD700" size={16} strokeWidth={2.5} />
            <Text style={styles.statLabel}>COMBO</Text>
            <Text style={styles.statValue}>×{gameState.combo}</Text>
          </View>
        </View>

        {/* Game Area */}
        <View style={[styles.gameArea, { height: GAME_AREA_HEIGHT }]}>
          {/* Menu Screen */}
          {gameState.gamePhase === 'menu' && (
            <View style={styles.menuScreen}>
              <Text style={styles.menuTitle}>Prêt?</Text>
              
              <View style={styles.colorPreview}>
                {COLORS.map((color, idx) => (
                  <View 
                    key={color.name}
                    style={[
                      styles.colorCircle,
                      { backgroundColor: color.hex }
                    ]}
                  />
                ))}
              </View>

              <Text style={styles.menuText}>
                Clique sur les cercles de la{' '}
                <Text style={styles.menuHighlight}>bonne couleur</Text>
              </Text>
              <Text style={styles.menuSubText}>
                Plus tu es rapide, plus tu gagnes de points!
              </Text>
              <View style={styles.menuWarningRow}>
                <Target color="#FF3366" size={20} strokeWidth={2.5} />
                <Text style={styles.menuWarning}>
                  Une erreur = Game Over
                </Text>
              </View>

              <TouchableOpacity
                style={styles.playButton}
                onPress={startGame}
                activeOpacity={0.8}
              >
                <Play color="#fff" size={24} strokeWidth={2.5} fill="#fff" />
                <Text style={styles.playButtonText}>JOUER</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Playing Screen */}
          {gameState.gamePhase === 'playing' && (
            <View style={styles.playingScreen}>
              {/* Target Color */}
              {gameState.targetColor && (
                <View style={styles.targetContainer}>
                  <View style={styles.targetHeader}>
                    <Target color="#FFD700" size={16} strokeWidth={2.5} />
                    <Text style={styles.targetLabel}>VISE</Text>
                  </View>
                  <View 
                    style={[
                      styles.targetCircle,
                      { backgroundColor: gameState.targetColor.hex }
                    ]}
                  />
                  <Text style={styles.targetName}>{gameState.targetColor.name}</Text>
                </View>
              )}

              {/* Circles */}
              {gameState.circles.map((circle) => (
                <TouchableOpacity
                  key={circle.id}
                  style={[
                    styles.circle,
                    {
                      backgroundColor: circle.color.hex,
                      width: circle.size,
                      height: circle.size,
                      left: circle.x,
                      top: circle.y,
                      borderRadius: circle.size / 2,
                    }
                  ]}
                  onPress={() => handleCircleClick(circle)}
                  activeOpacity={0.7}
                />
              ))}

              {/* Timer Bar */}
              <View style={styles.timerContainer}>
                <Animated.View 
                  style={[
                    styles.timerBar,
                    { width: timerWidth }
                  ]}
                />
              </View>

              {/* Combo Popup */}
              {showCombo && (
                <Animated.View 
                  style={[
                    styles.comboPopup,
                    {
                      opacity: comboAnim,
                      transform: [{
                        scale: comboAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.5, 1.2],
                        })
                      }]
                    }
                  ]}
                >
                  <Sparkles color="#00D4FF" size={32} strokeWidth={2.5} />
                  <Text style={styles.comboText}>COMBO ×{gameState.combo}!</Text>
                </Animated.View>
              )}
            </View>
          )}

          {/* Game Over Screen */}
          {gameState.gamePhase === 'gameOver' && (
            <ScrollView 
              contentContainerStyle={styles.gameOverScreen}
              showsVerticalScrollIndicator={false}
            >
              <Target color="#FF3366" size={50} strokeWidth={2} />
              <Text style={styles.gameOverTitle}>GAME OVER</Text>
              
              <Text style={styles.finalScore}>{gameState.score}</Text>
              
              <View style={styles.messageRow}>
                {React.createElement(getMessage().icon, { color: '#FFD700', size: 28, strokeWidth: 2.5 })}
                <Text style={styles.gameOverMessage}>{getMessage().text}</Text>
              </View>

              <TouchableOpacity
                style={styles.shareButton}
                onPress={shareScore}
                activeOpacity={0.8}
              >
                <Share2 color="#fff" size={20} strokeWidth={2.5} />
                <Text style={styles.shareButtonText}>Partager</Text>
              </TouchableOpacity>

              <View style={styles.gameOverButtons}>
                <TouchableOpacity
                  style={styles.replayButton}
                  onPress={startGame}
                  activeOpacity={0.8}
                >
                  <RotateCcw color="#fff" size={20} strokeWidth={2.5} />
                  <Text style={styles.replayButtonText}>REJOUER</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.menuButton}
                  onPress={() => setGameState(prev => ({ ...prev, gamePhase: 'menu' }))}
                  activeOpacity={0.8}
                >
                  <Menu color="#fff" size={20} strokeWidth={2.5} />
                  <Text style={styles.menuButtonText}>Menu</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b',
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
    color: '#FFD700',
    letterSpacing: -2,
  },
  subtitle: {
    fontSize: 18,
    color: '#00D4FF',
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
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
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
    fontSize: 24,
    fontWeight: '900',
    color: '#FFD700',
  },
  gameArea: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 24,
    padding: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    position: 'relative',
  },
  menuScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  menuTitle: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FF3366',
    marginBottom: 24,
  },
  colorPreview: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  colorCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  menuText: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '600',
  },
  menuHighlight: {
    color: '#00D4FF',
    fontWeight: '900',
  },
  menuSubText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginBottom: 12,
  },
  menuWarningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 32,
  },
  menuWarning: {
    fontSize: 16,
    color: '#FF3366',
    fontWeight: '700',
  },
  playButton: {
    backgroundColor: '#FF3366',
    paddingHorizontal: 48,
    paddingVertical: 20,
    borderRadius: 50,
    shadowColor: '#FF3366',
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
  playingScreen: {
    flex: 1,
  },
  targetContainer: {
    position: 'absolute',
    top: 16,
    alignSelf: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  targetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  targetLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '700',
    letterSpacing: 2,
  },
  targetCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  targetName: {
    fontSize: 18,
    fontWeight: '900',
    color: '#fff',
    marginTop: 8,
  },
  circle: {
    position: 'absolute',
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  timerContainer: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    height: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 6,
    overflow: 'hidden',
  },
  timerBar: {
    height: '100%',
    backgroundColor: '#00FF88',
    borderRadius: 6,
  },
  comboPopup: {
    position: 'absolute',
    top: '50%',
    alignSelf: 'center',
    zIndex: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  comboText: {
    fontSize: 48,
    fontWeight: '900',
    color: '#00D4FF',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  gameOverScreen: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  gameOverTitle: {
    fontSize: 30,
    fontWeight: '900',
    color: '#FF3366',
    marginTop: 16,
    marginBottom: 24,
  },
  finalScore: {
    fontSize: 96,
    fontWeight: '900',
    color: '#FFD700',
    marginBottom: 24,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 32,
  },
  gameOverMessage: {
    fontSize: 24,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  shareButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  gameOverButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  replayButton: {
    backgroundColor: '#FF3366',
    paddingHorizontal: 32,
    paddingVertical: 20,
    borderRadius: 50,
    shadowColor: '#FF3366',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  replayButtonText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#fff',
  },
  menuButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 32,
    paddingVertical: 20,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
});