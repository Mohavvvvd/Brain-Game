import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  Linking,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { 
  Github, 
  Linkedin, 
  Mail, 
  Globe, 
  Code2,
  Heart,
  Sparkles
} from 'lucide-react-native';

type AboutPageProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'About'>;
};

function AboutPage({ navigation }: AboutPageProps) {
  const openLink = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } catch (error) {
      console.log('Error opening link:', error);
    }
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
        <Text style={styles.backButtonText}>← Retour</Text>
      </TouchableOpacity>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.emoji}>🧠</Text>
          <Text style={styles.title}>À PROPOS</Text>
        </View>

        {/* Content Sections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎮 Brain Games</Text>
          <Text style={styles.sectionText}>
            Brain Games est une collection de jeux conçus pour entraîner ton
            cerveau et améliorer tes capacités cognitives de manière amusante
            et addictive.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚡ SPEEDY</Text>
          <Text style={styles.sectionText}>
            Teste ta vitesse et ta précision! Clique sur les cercles de la
            bonne couleur avant que le temps ne s'écoule. Plus tu es rapide,
            plus tu gagnes de points. Attention, une seule erreur et c'est
            terminé!
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🧠 MEMORY</Text>
          <Text style={styles.sectionText}>
            Entraîne ta mémoire! Observe la séquence de couleurs qui s'affiche,
            mémorise-la, puis reproduis-la dans le bon ordre. La séquence
            devient de plus en plus longue à chaque niveau.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👆 REFLEX</Text>
          <Text style={styles.sectionText}>
            Mesure tes réflexes! Attends que la cible apparaisse et tape aussi
            vite que possible. Ton temps de réaction est mesuré en
            millisecondes. Peux-tu battre ton record?
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💡 Conseils</Text>
          <Text style={styles.sectionText}>
            • Joue régulièrement pour améliorer tes performances{'\n'}
            • Concentre-toi et évite les distractions{'\n'}
            • Challenge tes amis et partage tes scores{'\n'}
            • Chaque jeu entraîne différentes capacités cognitives
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏆 Objectifs</Text>
          <Text style={styles.sectionText}>
            Améliore ta vitesse de réaction, ta mémoire visuelle et ta
            coordination œil-main tout en t'amusant. Ces jeux sont parfaits
            pour de courtes sessions d'entraînement cérébral!
          </Text>
        </View>

        {/* Developer Section */}
        <View style={styles.developerSection}>
          <View style={styles.developerHeader}>
            <Code2 color="#3b82f6" size={28} strokeWidth={2.5} />
            <Text style={styles.developerTitle}>Développeur</Text>
            <Code2 color="#3b82f6" size={28} strokeWidth={2.5} />
          </View>

          <View style={styles.developerCard}>
            <View style={styles.developerInfo}>
              <Text style={styles.developerName}>Mohamed Ghoul</Text>
              <View style={styles.developerBadge}>
                <Sparkles color="#FFD700" size={16} />
                <Text style={styles.developerRole}>Full Stack Developer</Text>
              </View>
              <Text style={styles.developerBio}>
                Passionné par le développement mobile et les expériences utilisateur innovantes.
              </Text>
            </View>

            {/* Social Links */}
            <View style={styles.socialLinks}>
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => openLink('https://github.com/mohavvvvd')}
                activeOpacity={0.7}
              >
                <Github color="#fff" size={24} strokeWidth={2} />
                <Text style={styles.socialText}>GitHub</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => openLink('https://www.linkedin.com/in/mohamed-ghoul-224982287')}
                activeOpacity={0.7}
              >
                <Linkedin color="#fff" size={24} strokeWidth={2} />
                <Text style={styles.socialText}>LinkedIn</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => openLink('mailto:mohavvvvd.2021@gmail.com.com')}
                activeOpacity={0.7}
              >
                <Mail color="#fff" size={24} strokeWidth={2} />
                <Text style={styles.socialText}>Email</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => openLink('https://mohavvvvd.netlify.app')}
                activeOpacity={0.7}
              >
                <Globe color="#fff" size={24} strokeWidth={2} />
                <Text style={styles.socialText}>Portfolio</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.techStack}>
              <Text style={styles.techStackTitle}>Technologies utilisées:</Text>
              <View style={styles.techTags}>
                <View style={styles.techTag}>
                  <Text style={styles.techTagText}>React Native</Text>
                </View>
                <View style={styles.techTag}>
                  <Text style={styles.techTagText}>TypeScript</Text>
                </View>
                <View style={styles.techTag}>
                  <Text style={styles.techTagText}>Animated API</Text>
                </View>
                <View style={styles.techTag}>
                  <Text style={styles.techTagText}>AsyncStorage</Text>
                </View>
                <View style={styles.techTag}>
                  <Text style={styles.techTagText}>React Navigation</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Développé avec</Text>
            <Heart color="#FF3366" size={16} fill="#FF3366" />
            <Text style={styles.footerText}>pour entraîner ton cerveau</Text>
          </View>
          <Text style={styles.footerText}>Mohamed Ghoul Productions 2026 ©</Text>
          <Text style={styles.footerText}>Version 1.0.0</Text>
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
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 120,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 12,
  },
  title: {
    fontSize: 42,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -1,
  },
  section: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 12,
  },
  sectionText: {
    fontSize: 15,
    color: '#cbd5e1',
    lineHeight: 24,
  },
  developerSection: {
    marginTop: 8,
    marginBottom: 24,
  },
  developerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 20,
  },
  developerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#3b82f6',
    letterSpacing: -0.5,
  },
  developerCard: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 2,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  developerInfo: {
    alignItems: 'center',
    marginBottom: 24,
  },
  developerName: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 8,
  },
  developerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 50,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  developerRole: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFD700',
  },
  developerBio: {
    fontSize: 15,
    color: '#cbd5e1',
    textAlign: 'center',
    lineHeight: 22,
  },
  socialLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  socialButton: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  socialText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
  techStack: {
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  techStackTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#94a3b8',
    marginBottom: 12,
    textAlign: 'center',
  },
  techTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  techTag: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.4)',
  },
  techTagText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#60a5fa',
  },
  footer: {
    alignItems: 'center',
    paddingTop: 24,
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

export default AboutPage;