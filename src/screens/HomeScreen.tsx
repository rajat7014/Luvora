import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Image, TouchableOpacity, Dimensions, Modal, Platform } from 'react-native';
import Swiper from 'react-native-deck-swiper';
import { dummyProfiles } from '../data/dummyProfiles';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { LinearGradient } from 'expo-linear-gradient';

const { height, width } = Dimensions.get('window');

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

export default function HomeScreen({ navigation }: Props) {
  const swiperRef = useRef<Swiper<any>>(null);
  const [matchModalVisible, setMatchModalVisible] = useState(false);
  const [matchedProfile, setMatchedProfile] = useState<any>(null);

  const onSwipedRight = (cardIndex: number) => {
    const profile = dummyProfiles[cardIndex];
    setMatchedProfile(profile);
    setMatchModalVisible(true);
  };

  const startVideoCall = () => {
    setMatchModalVisible(false);
    navigation.navigate('VideoCall', { remoteUserId: matchedProfile?.id, channelName: 'dating_app_channel' });
  };

  const Card = ({ card }: { card: any }) => {
    if (!card) return <View style={styles.card} />;
    return (
      <View style={styles.card}>
        <Image source={{ uri: card.image }} style={styles.cardImage} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)', 'rgba(0,0,0,1)']}
          style={styles.cardGradient}
        >
          <Text style={styles.name}>{card.name}, {card.age}</Text>
          <Text style={styles.bio}>{card.bio}</Text>
        </LinearGradient>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#1a101f', '#0f0f13', '#0f0f13']}
        style={{ position: 'absolute', top: 0, left: 0, bottom: 0, right: 0 }}
      />

      <View style={styles.header}>
        <Text style={styles.headerText}>Discover</Text>
      </View>

      <View style={styles.swiperContainer}>
        <Swiper
          ref={swiperRef}
          cards={dummyProfiles}
          renderCard={(card) => <Card card={card} />}
          onSwipedRight={onSwipedRight}
          cardIndex={0}
          backgroundColor={'transparent'}
          stackSize={3}
          cardVerticalMargin={10}
          animateCardOpacity
          swipeBackCard
          infinite={true}
          overlayLabels={{
            left: {
              title: 'NOPE',
              style: {
                label: {
                  backgroundColor: 'transparent',
                  borderColor: '#ff3b30',
                  color: '#ff3b30',
                  borderWidth: 4,
                  fontSize: 32,
                },
                wrapper: {
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  justifyContent: 'flex-start',
                  marginTop: 30,
                  marginLeft: -30,
                }
              }
            },
            right: {
              title: 'LIKE',
              style: {
                label: {
                  backgroundColor: 'transparent',
                  borderColor: '#34c759',
                  color: '#34c759',
                  borderWidth: 4,
                  fontSize: 32,
                },
                wrapper: {
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  justifyContent: 'flex-start',
                  marginTop: 30,
                  marginLeft: 30,
                }
              }
            }
          }}
        />
      </View>
      
      <View style={styles.actionButtonsContainer}>
        <TouchableOpacity 
          activeOpacity={0.8}
          style={[styles.actionButton, styles.nopeButton]} 
          onPress={() => swiperRef.current?.swipeLeft()}
        >
          <Text style={[styles.actionButtonIcon, { color: '#ff3b30' }]}>✕</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          activeOpacity={0.8}
          style={[styles.actionButton, styles.likeButton]} 
          onPress={() => swiperRef.current?.swipeRight()}
        >
          <Text style={[styles.actionButtonIcon, { color: '#34c759' }]}>♥</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={matchModalVisible} transparent animationType="fade">
        <LinearGradient colors={['rgba(0,0,0,0.9)', 'rgba(26,16,31,0.95)']} style={styles.modalContainer}>
          <View style={styles.matchCard}>
            <Text style={styles.matchTitle}>It's a Match!</Text>
            <Text style={styles.matchSubtitle}>You and {matchedProfile?.name} have liked each other.</Text>
            
            <View style={styles.matchImagesContainer}>
              <View style={[styles.matchImageWrapper, { zIndex: 1 }]}>
                <Image source={{ uri: matchedProfile?.image }} style={styles.matchImage} />
              </View>
            </View>
            
            <TouchableOpacity activeOpacity={0.8} onPress={startVideoCall} style={{ width: '100%' }}>
              <LinearGradient
                colors={['#ff4b4b', '#ff2b55']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.callButton}
              >
                <Text style={styles.callButtonText}>📹 Video Call Now</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.keepSwipingButton} onPress={() => setMatchModalVisible(false)}>
              <Text style={styles.keepSwipingText}>Keep Swiping</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f13',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 10 : 30,
    paddingBottom: 10,
    zIndex: 10,
  },
  headerText: {
    color: '#fff',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  swiperContainer: {
    flex: 1,
    marginTop: -20,
  },
  card: {
    height: height * 0.68,
    borderRadius: 24,
    backgroundColor: '#1c1c1e',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    position: 'absolute',
  },
  cardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
    justifyContent: 'flex-end',
    padding: 24,
  },
  name: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  bio: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 24,
    fontWeight: '500',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    paddingBottom: Platform.OS === 'ios' ? 20 : 50,
    zIndex: 10,
    gap: 20,
  },
  actionButton: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(28, 28, 30, 0.8)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  nopeButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 59, 48, 0.5)',
  },
  likeButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: 'rgba(52, 199, 89, 0.5)',
  },
  skipText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 16,
    fontWeight: '600',
  },
  actionButtonIcon: {
    fontSize: 32,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  matchCard: {
    width: '100%',
    alignItems: 'center',
  },
  matchTitle: {
    fontSize: 42,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 10,
    fontStyle: 'italic',
    letterSpacing: 1,
  },
  matchSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginBottom: 40,
    fontWeight: '500',
  },
  matchImagesContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 50,
  },
  matchImageWrapper: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  },
  matchImage: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 4,
    borderColor: '#ff3b30',
  },
  callButton: {
    width: '100%',
    padding: 20,
    borderRadius: 100,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#ff3b30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  callButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  keepSwipingButton: {
    width: '100%',
    padding: 20,
    borderRadius: 100,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  keepSwipingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
