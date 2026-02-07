import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  Dimensions,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { 
  Zap, 
  Brain, 
  Hand,
  Info,
  Share2,
  Gamepad2,
  Heart,
  Sparkles
} from 'lucide-react-native';

type LandingPageProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Landing'>;
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function LandingPage({ navigation }: LandingPageProps) {
  const games = [
    {
      id: 'speedy',
      title: 'SPEEDY',
      icon: Zap,
      color: '#FF3366',
      bgGradient: 'rgba(255, 51, 102, 0.15)',
      description: 'Vitesse & Précision',
      screen: 'SpeedyGame' as keyof RootStackParamList,
    },
    {
      id: 'memory',
      title: 'MEMORY',
      icon: Brain,
      color: '#9333EA',
      bgGradient: 'rgba(147, 51, 234, 0.15)',
      description: 'Mémoire Visuelle',
      screen: 'MemoryGame' as keyof RootStackParamList,
    },
    {
      id: 'reflex',
      title: 'REFLEX',
      icon: Hand,
      color: '#0EA5E9',
      bgGradient: 'rgba(14, 165, 233, 0.15)',
      description: 'Temps de Réaction',
      screen: 'ReflexGame' as keyof RootStackParamList,
    },
  ];

  const handleShare = async () => {
    // Share functionality would go here
    console.log('Share app');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIconContainer}>
            <Gamepad2 color="#3b82f6" size={56} strokeWidth={2.5} />
          </View>
          <Text style={styles.appTitle}>BRAIN GAMES</Text>
          <Text style={styles.appSubtitle}>Entraîne ton cerveau!</Text>
        </View>

        {/* Action Buttons Row */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('About')}
            activeOpacity={0.7}
          >
            <Info color="#fff" size={20} strokeWidth={2.5} />
            <Text style={styles.actionButtonText}>À propos</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.shareButton]}
            onPress={handleShare}
            activeOpacity={0.7}
          >
            <Share2 color="#fff" size={20} strokeWidth={2.5} />
            <Text style={styles.actionButtonText}>Partager</Text>
          </TouchableOpacity>
        </View>

        {/* Section Title */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Choisis ton jeu</Text>
          <View style={styles.sectionLine} />
        </View>

        {/* Games Grid */}
        <View style={styles.gamesGrid}>
          {games.map((game) => {
            const IconComponent = game.icon;
            return (
              <TouchableOpacity
                key={game.id}
                style={[
                  styles.gameCard,
                  { 
                    backgroundColor: game.bgGradient,
                    borderColor: game.color,
                  }
                ]}
                onPress={() => navigation.navigate(game.screen)}
                activeOpacity={0.7}
              >
                {/* Icon Badge */}
                <View style={[styles.iconContainer, { backgroundColor: game.color }]}>
                  <IconComponent color="#fff" size={32} strokeWidth={2.5} />
                </View>

                {/* Content */}
                <View style={styles.cardContent}>
                  <Text style={[styles.cardTitle, { color: game.color }]}>
                    {game.title}
                  </Text>
                  <Text style={styles.cardDescription}>{game.description}</Text>
                </View>

                {/* Play Arrow */}
                <View style={styles.playArrow}>
                  <Sparkles color={game.color} size={24} strokeWidth={2.5} />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Développé avec</Text>
            <Heart color="#FF3366" size={14} fill="#FF3366" />
            <Text style={styles.footerText}>pour entraîner ton cerveau</Text>
          </View>
          <Text style={styles.footerText}>Mohamed Ghoul Productions 2026 ©</Text>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  headerIconContainer: {
    marginBottom: 16,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    padding: 16,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  appTitle: {
    fontSize: 48,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -2,
    marginBottom: 6,
    textAlign: 'center',
  },
  appSubtitle: {
    fontSize: 18,
    color: '#94a3b8',
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  actionButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  shareButton: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderColor: 'rgba(59, 130, 246, 0.4)',
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#fff',
  },
  sectionHeader: {
    marginBottom: 20,
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 12,
  },
  sectionLine: {
    width: 60,
    height: 3,
    backgroundColor: '#3b82f6',
    borderRadius: 2,
  },
  gamesGrid: {
    gap: 14,
    marginBottom: 32,
  },
  gameCard: {
    borderRadius: 24,
    padding: 16,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -1,
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '600',
  },
  playArrow: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 20,
    gap: 8,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerText: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
  },
});