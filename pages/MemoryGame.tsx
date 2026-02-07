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
  Brain,
  BarChart3,
  Star,
  Trophy,
  Eye,
  Hand,
  Zap,
  CheckCircle,
  Share2,
  RotateCcw,
  Menu
} from 'lucide-react-native';

type MemoryGameProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'MemoryGame'>;
};

interface GameColor {
  name: string;
  hex: string;
}

const COLORS: GameColor[] = [
  { name: 'Rouge', hex: '#FF3366' },
  { name: 'Bleu', hex: '#0EA5E9' },
  { name: 'Vert', hex: '#10B981' },
  { name: 'Jaune', hex: '#FFD700' },
  { name: 'Violet', hex: '#9333EA' },
  { name: 'Orange', hex: '#F97316' },
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type GamePhase = 'menu' | 'watching' | 'playing' | 'correct' | 'gameOver';

export default function MemoryGame({ navigation }: MemoryGameProps) {
  const [gamePhase, setGamePhase] = useState<GamePhase>('menu');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerSequence, setPlayerSequence] = useState<number[]>([]);
  const [activeColor, setActiveColor] = useState<number | null>(null);
  const [canPlay, setCanPlay] = useState(false);

  const flashAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadHighScore();
  }, []);

  const loadHighScore = async () => {
    try {
      const saved = await AsyncStorage.getItem('memoryHighScore');
      if (saved) {
        setHighScore(parseInt(saved));
      }
    } catch (error) {
      console.log('Error loading high score:', error);
    }
  };

  const saveHighScore = async (score: number) => {
    try {
      await AsyncStorage.setItem('memoryHighScore', score.toString());
    } catch (error) {
      console.log('Error saving high score:', error);
    }
  };

  const startGame = useCallback(() => {
    setGamePhase('watching');
    setLevel(1);
    setScore(0);
    setPlayerSequence([]);
    
    const newSequence = [Math.floor(Math.random() * COLORS.length)];
    setSequence(newSequence);
    
    setTimeout(() => {
      playSequence(newSequence);
    }, 1000);
  }, []);

  const playSequence = useCallback((seq: number[]) => {
    setCanPlay(false);
    let index = 0;

    const playNext = () => {
      if (index < seq.length) {
        setActiveColor(seq[index]);
        
        Animated.sequence([
          Animated.timing(flashAnim, {
            toValue: 1.3,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(flashAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
        ]).start();

        setTimeout(() => {
          setActiveColor(null);
          index++;
          setTimeout(playNext, 300);
        }, 500);
      } else {
        setTimeout(() => {
          setGamePhase('playing');
          setCanPlay(true);
        }, 500);
      }
    };

    playNext();
  }, []);

  const handleColorPress = useCallback((colorIndex: number) => {
    if (!canPlay || gamePhase !== 'playing') return;

    const newPlayerSequence = [...playerSequence, colorIndex];
    setPlayerSequence(newPlayerSequence);

    // Flash feedback
    setActiveColor(colorIndex);
    setTimeout(() => setActiveColor(null), 200);

    // Check if correct
    const currentIndex = newPlayerSequence.length - 1;
    if (newPlayerSequence[currentIndex] !== sequence[currentIndex]) {
      // Wrong!
      setGamePhase('gameOver');
      setCanPlay(false);
      
      const newHighScore = Math.max(score, highScore);
      if (newHighScore > highScore) {
        saveHighScore(newHighScore);
        setHighScore(newHighScore);
      }
      return;
    }

    // Check if sequence complete
    if (newPlayerSequence.length === sequence.length) {
      // Correct sequence!
      setCanPlay(false);
      setGamePhase('correct');
      
      const newScore = score + level * 10;
      setScore(newScore);
      
      setTimeout(() => {
        const newLevel = level + 1;
        setLevel(newLevel);
        setPlayerSequence([]);
        
        const newSequence = [...sequence, Math.floor(Math.random() * COLORS.length)];
        setSequence(newSequence);
        setGamePhase('watching');
        
        setTimeout(() => {
          playSequence(newSequence);
        }, 500);
      }, 1500);
    }
  }, [canPlay, gamePhase, playerSequence, sequence, level, score, highScore]);

  const shareScore = async () => {
    const text = `🧠 J'ai atteint le niveau ${level} sur Memory! Score: ${score} points. Peux-tu faire mieux? 💜`;
    try {
      await Share.share({ message: text });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  const getMessage = () => {
    if (level >= 15) return { text: 'GÉNIE! 🧙', icon: Zap };
    if (level >= 10) return { text: 'INCROYABLE! 🌟', icon: Star };
    if (level >= 7) return { text: 'EXCELLENT! 💫', icon: Trophy };
    if (level >= 5) return { text: 'Bien joué! 👍', icon: CheckCircle };
    return { text: 'Pas mal! 🎯', icon: Brain };
  };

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
            <Brain color="#9333EA" size={48} strokeWidth={2.5} />
            <Text style={styles.title}>MEMORY</Text>
            <Brain color="#9333EA" size={48} strokeWidth={2.5} />
          </View>
          <Text style={styles.subtitle}>Entraîne ta mémoire visuelle</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <BarChart3 color="#C084FC" size={16} strokeWidth={2.5} />
            <Text style={styles.statLabel}>NIVEAU</Text>
            <Text style={styles.statValue}>{level}</Text>
          </View>
          
          <View style={styles.statCard}>
            <Star color="#C084FC" size={16} strokeWidth={2.5} />
            <Text style={styles.statLabel}>SCORE</Text>
            <Text style={styles.statValue}>{score}</Text>
          </View>
          
          <View style={styles.statCard}>
            <Trophy color="#C084FC" size={16} strokeWidth={2.5} />
            <Text style={styles.statLabel}>RECORD</Text>
            <Text style={styles.statValue}>{highScore}</Text>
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
                  <Eye color="#C084FC" size={20} strokeWidth={2.5} />
                  <Text style={styles.instructionText}>Observe la séquence de couleurs</Text>
                </View>
                <View style={styles.instructionRow}>
                  <Brain color="#C084FC" size={20} strokeWidth={2.5} />
                  <Text style={styles.instructionText}>Mémorise l'ordre</Text>
                </View>
                <View style={styles.instructionRow}>
                  <Hand color="#C084FC" size={20} strokeWidth={2.5} />
                  <Text style={styles.instructionText}>Reproduis la séquence</Text>
                </View>
                <View style={styles.instructionRow}>
                  <Zap color="#C084FC" size={20} strokeWidth={2.5} />
                  <Text style={styles.instructionText}>La séquence s'allonge à chaque niveau!</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.playButton}
                onPress={startGame}
                activeOpacity={0.8}
              >
                <Brain color="#fff" size={24} strokeWidth={2.5} />
                <Text style={styles.playButtonText}>JOUER</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Playing */}
          {(gamePhase === 'watching' || gamePhase === 'playing' || gamePhase === 'correct') && (
            <View style={styles.playingScreen}>
              <View style={styles.statusContainer}>
                {gamePhase === 'watching' && (
                  <View style={styles.statusRow}>
                    <Eye color="#C084FC" size={28} strokeWidth={2.5} />
                    <Text style={styles.statusText}>Observe...</Text>
                  </View>
                )}
                {gamePhase === 'playing' && (
                  <View style={styles.statusRow}>
                    <Hand color="#C084FC" size={28} strokeWidth={2.5} />
                    <Text style={styles.statusText}>
                      À toi! ({playerSequence.length}/{sequence.length})
                    </Text>
                  </View>
                )}
                {gamePhase === 'correct' && (
                  <View style={styles.statusRow}>
                    <CheckCircle color="#10B981" size={32} strokeWidth={2.5} />
                    <Text style={styles.correctText}>Parfait!</Text>
                  </View>
                )}
              </View>

              <View style={styles.colorsGrid}>
                {COLORS.map((color, index) => (
                  <Animated.View
                    key={index}
                    style={[
                      styles.colorButton,
                      {
                        backgroundColor: color.hex,
                        opacity: activeColor === index ? 0.5 : 1,
                        transform: activeColor === index ? [{ scale: flashAnim }] : [{ scale: 1 }],
                      }
                    ]}
                  >
                    <TouchableOpacity
                      style={styles.colorTouchable}
                      onPress={() => handleColorPress(index)}
                      activeOpacity={0.7}
                      disabled={!canPlay}
                    />
                  </Animated.View>
                ))}
              </View>
            </View>
          )}

          {/* Game Over */}
          {gamePhase === 'gameOver' && (
            <View style={styles.gameOverScreen}>
              <Brain color="#9333EA" size={80} strokeWidth={2} />
              <Text style={styles.gameOverTitle}>GAME OVER</Text>
              
              <Text style={styles.levelReached}>Niveau {level}</Text>
              <Text style={styles.finalScore}>{score} points</Text>
              
              <View style={styles.messageRow}>
                {React.createElement(getMessage().icon, { color: '#C084FC', size: 28, strokeWidth: 2.5 })}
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
                  onPress={() => setGamePhase('menu')}
                  activeOpacity={0.8}
                >
                  <Menu color="#fff" size={20} strokeWidth={2.5} />
                  <Text style={styles.menuButtonText}>Menu</Text>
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
    color: '#9333EA',
    letterSpacing: -2,
  },
  subtitle: {
    fontSize: 18,
    color: '#C084FC',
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
    color: '#C084FC',
  },
  gameArea: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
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
    color: '#9333EA',
    marginBottom: 32,
  },
  instructionsBox: {
    backgroundColor: 'rgba(147, 51, 234, 0.1)',
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(147, 51, 234, 0.3)',
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  instructionText: {
    flexShrink: 1,
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  
  },
  playButton: {
    backgroundColor: '#9333EA',
    paddingHorizontal: 48,
    paddingVertical: 20,
    borderRadius: 50,
    shadowColor: '#9333EA',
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
  statusContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#C084FC',
  },
  correctText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#10B981',
  },
  colorsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'center',
  },
  colorButton: {
    width: (SCREEN_WIDTH - 96) / 3,
    height: (SCREEN_WIDTH - 96) / 3,
    borderRadius: 20,
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  colorTouchable: {
    width: '100%',
    height: '100%',
  },
  gameOverScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameOverTitle: {
    fontSize: 40,
    fontWeight: '900',
    color: '#9333EA',
    marginTop: 16,
    marginBottom: 24,
  },
  levelReached: {
    fontSize: 20,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 8,
  },
  finalScore: {
    fontSize: 72,
    fontWeight: '900',
    color: '#C084FC',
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
    backgroundColor: '#9333EA',
    paddingHorizontal: 32,
    paddingVertical: 20,
    borderRadius: 50,
    shadowColor: '#9333EA',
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