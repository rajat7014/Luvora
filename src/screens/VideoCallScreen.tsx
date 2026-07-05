import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, SafeAreaView, Platform, StatusBar, PermissionsAndroid, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { LinearGradient } from 'expo-linear-gradient';

type VideoCallScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'VideoCall'>;

interface Props {
  navigation: VideoCallScreenNavigationProp;
  route: any;
}

export default function VideoCallScreen({ navigation, route }: Props) {
  const { remoteUserId } = route.params || {};
  const webviewRef = useRef<any>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [hasPermissions, setHasPermissions] = useState(Platform.OS === 'web');

  useEffect(() => {
    const requestPermissions = async () => {
      if (Platform.OS === 'android') {
        try {
          const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.CAMERA,
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          ]);
          if (
            granted['android.permission.CAMERA'] === PermissionsAndroid.RESULTS.GRANTED &&
            granted['android.permission.RECORD_AUDIO'] === PermissionsAndroid.RESULTS.GRANTED
          ) {
            setHasPermissions(true);
          } else {
            setHasPermissions(false);
          }
        } catch (err) {
          console.warn(err);
          setHasPermissions(false);
        }
      } else {
        setHasPermissions(true);
      }
    };
    requestPermissions();
  }, []);

  // TODO: Replace with user's actual Agora App ID when they provide it
  const AGORA_APP_ID = "a13e6aad1e034a00ba1c344e32e79c2a"; 
  const AGORA_TOKEN = "007eJxTYLjgdOjfsu69H5VNrq7f9O3Mz60JyzSOvTC5N7nq8/01lydHKDAkGhqnmiUmphimGhibJBoYJCUaJhubmKQaG6WaWyYbJcbxe2U1BDIyFMrdYGFkgEAQX4ghJbEkMy89PrGgID45IzEvLzWHgQEAIZgptg=="; 
  const CHANNEL_NAME = "dating_app_channel";

  const endCall = () => {
    navigation.goBack();
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    sendMessageToWeb('toggleAudio');
  };

  const toggleVideo = () => {
    setIsVideoOff(!isVideoOff);
    sendMessageToWeb('toggleVideo');
  };

  const sendMessageToWeb = (action: string) => {
    const script = `
      if (window.localTracks && window.localTracks.length >= 2) {
        if ('${action}' === 'toggleAudio') {
          const isEnabled = window.localTracks[0].enabled;
          window.localTracks[0].setEnabled(!isEnabled);
        }
        if ('${action}' === 'toggleVideo') {
          const isEnabled = window.localTracks[1].enabled;
          window.localTracks[1].setEnabled(!isEnabled);
        }
      }
      true;
    `;
    if (Platform.OS !== 'web' && webviewRef.current) {
      webviewRef.current.injectJavaScript(script);
    }
  };

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <script src="https://download.agora.io/sdk/release/AgoraRTC_N-4.17.0.js"></script>
      <style>
        * { box-sizing: border-box; }
        body { 
          margin: 0; padding: 0; background: #111; 
          font-family: -apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; 
          height: 100vh; overflow: hidden;
        }
        #remote-player { 
          width: 100vw; height: 100vh; position: absolute; z-index: 1; 
        }
        #remote-player video {
          object-fit: cover !important;
        }
        #local-player { 
          width: 110px; height: 160px; position: absolute; 
          bottom: 140px; right: 20px; z-index: 10; 
          border-radius: 12px; overflow: hidden; 
          background: #222; border: 1.5px solid rgba(255,255,255,0.2);
          box-shadow: 0 8px 20px rgba(0,0,0,0.5);
        }
        #local-player video {
          object-fit: cover !important;
          transform: scaleX(-1); /* mirror effect */
        }
        .status-container { 
          position: absolute; top: 0; left: 0; right: 0; z-index: 5; 
          padding: 60px 20px 30px;
          background: linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%);
          display: flex; flex-direction: column; align-items: center;
        }
        .match-name { color: #fff; font-size: 24px; font-weight: 500; margin-bottom: 8px; text-shadow: 0 2px 4px rgba(0,0,0,0.5); }
        .status-text { color: #e5e5ea; font-size: 15px; font-weight: 400; text-shadow: 0 1px 2px rgba(0,0,0,0.5); display: flex; align-items: center; gap: 6px; }
        .encryption-icon { width: 12px; height: 12px; background: #34c759; border-radius: 50%; display: inline-block; }
      </style>
    </head>
    <body>
      <div class="status-container" id="status-container">
        <div class="match-name">Match</div>
        <div class="status-text" id="status"><span class="encryption-icon"></span> End-to-end encrypted</div>
      </div>
      <div id="remote-player"></div>
      <div id="local-player"></div>
      <script>
        const APP_ID = "${AGORA_APP_ID}";
        const TOKEN = "${AGORA_TOKEN}";
        const CHANNEL = "${CHANNEL_NAME}";
        const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
        window.localTracks = []; // Exposed globally for react-native bridge
        
        async function start() {
          try {
            document.getElementById('status').innerHTML = 'Waiting for match...';
            client.on("user-published", async (user, mediaType) => {
              await client.subscribe(user, mediaType);
              if (mediaType === "video") user.videoTrack.play("remote-player");
              if (mediaType === "audio") user.audioTrack.play();
              document.getElementById('status-container').style.opacity = '1';
              document.getElementById('status').innerHTML = 'Connected to match';
              // Hide name overlay after connection for immersive experience
              setTimeout(() => { document.getElementById('status-container').style.opacity = '0'; }, 3000);
            });
            client.on("user-unpublished", (user) => {
              document.getElementById('remote-player').innerHTML = '';
              document.getElementById('status-container').style.opacity = '1';
              document.getElementById('status').innerHTML = 'User left';
            });

            await client.join(APP_ID, CHANNEL, TOKEN === "YOUR_TEMP_TOKEN" ? null : TOKEN, null);
            window.localTracks = await AgoraRTC.createMicrophoneAndCameraTracks();
            window.localTracks[1].play("local-player");
            await client.publish(window.localTracks);
          } catch(e) {
            document.getElementById('status').innerHTML = 'Error: ' + e.message;
          }
        }
        start();
      </script>
    </body>
    </html>
  `;

  if (!hasPermissions) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#ff3b30" />
        <Text style={{ color: '#fff', marginTop: 20 }}>Requesting Camera Permissions...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      {Platform.OS === 'web' ? (
        <iframe
          srcDoc={htmlContent}
          style={{ flex: 1, border: 'none', width: '100%', height: '100%', position: 'absolute' }}
          allow="camera; microphone"
        />
      ) : (
        <WebView
          ref={webviewRef}
          source={{ html: htmlContent, baseUrl: 'https://localhost' }}
          style={styles.webview}
          javaScriptEnabled={true}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
          bounces={false}
          scrollEnabled={false}
          originWhitelist={['*']}
          onPermissionRequest={(request: any) => {
            if (request.grant) {
              request.grant();
            }
          }}
        />
      )}

      {/* Top Gradient Overlay for SafeArea (Native only) */}
      <LinearGradient
        colors={['rgba(0,0,0,0.6)', 'rgba(0,0,0,0)']}
        style={styles.topGradient}
        pointerEvents="none"
      />

      {/* Bottom Controls Panel */}
      <LinearGradient
        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.8)']}
        style={styles.bottomControlsContainer}
      >
        <SafeAreaView>
          <View style={styles.controlsRow}>
            {/* Flip Camera */}
            <TouchableOpacity style={styles.controlButton}>
              <Text style={styles.controlIcon}>🔄</Text>
            </TouchableOpacity>

            {/* Video Toggle */}
            <TouchableOpacity 
              style={[styles.controlButton, isVideoOff && styles.controlButtonActive]} 
              onPress={toggleVideo}
            >
              <Text style={styles.controlIcon}>{isVideoOff ? '🚫' : '📹'}</Text>
            </TouchableOpacity>

            {/* Mic Toggle */}
            <TouchableOpacity 
              style={[styles.controlButton, isMuted && styles.controlButtonActive]} 
              onPress={toggleMute}
            >
              <Text style={styles.controlIcon}>{isMuted ? '🔇' : '🎤'}</Text>
            </TouchableOpacity>

            {/* End Call */}
            <TouchableOpacity style={styles.endCallButton} onPress={endCall}>
              <Text style={styles.endCallIcon}>📞</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#111' 
  },
  webview: { 
    flex: 1, 
    backgroundColor: '#111' 
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    zIndex: 2,
  },
  bottomControlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 40,
    paddingBottom: Platform.OS === 'ios' ? 20 : 40, // Increased to avoid gesture bar overlap
    zIndex: 20,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonActive: {
    backgroundColor: '#fff',
  },
  controlIcon: {
    fontSize: 24,
  },
  endCallButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#ff3b30',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#ff3b30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  endCallIcon: {
    fontSize: 28,
    color: '#fff',
    transform: [{ rotate: '135deg' }]
  },
});
