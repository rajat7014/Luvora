import * as React from 'react';
import { WebView } from 'react-native-webview';

export default function FirebaseRecaptcha(props: any) {
  const { firebaseConfig, onVerify, onLoad, onError, onFullChallenge } = props;
  const webview = React.useRef<any>(null);

  if (!firebaseConfig) return null;

  const html = `
<!DOCTYPE html><html>
<head>
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
  <script src="https://www.gstatic.com/firebasejs/8.0.0/firebase-app.js"></script>
  <script src="https://www.gstatic.com/firebasejs/8.0.0/firebase-auth.js"></script>
  <script type="text/javascript">firebase.initializeApp(${JSON.stringify(firebaseConfig)});</script>
  <style>
    html, body { height: 100%; }
  </style>
</head>
<body>
  <div id="recaptcha-cont" class="g-recaptcha"></div>
  <script>
    function onVerify(token) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'verify', token: token }));
    }
    function onLoad() {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'load' }));
      window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier("recaptcha-cont", {
        size: "normal",
        callback: onVerify
      });
      window.recaptchaVerifier.render();
    }
    function onError() {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error' }));
    }
  </script>
  <script src="https://www.google.com/recaptcha/api.js?onload=onLoad&render=explicit" onerror="onError()"></script>
</body></html>`;

  return (
    <WebView
      ref={webview}
      javaScriptEnabled
      automaticallyAdjustContentInsets
      scalesPageToFit
      source={{ html, baseUrl: `https://${firebaseConfig.authDomain}` }}
      onMessage={(event) => {
        const data = JSON.parse(event.nativeEvent.data);
        switch (data.type) {
          case 'load': onLoad && onLoad(); break;
          case 'error': onError && onError(); break;
          case 'verify': onVerify && onVerify(data.token); break;
        }
      }}
      {...props}
    />
  );
}
