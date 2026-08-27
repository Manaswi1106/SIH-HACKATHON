import { LanguageCode } from '../types';
import { ISL_SIGNS } from '../data/islDictionary';

export const UI_TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    app_title: 'SIGNBRIDGE AI',
    app_tagline: 'AI-Powered Indian Sign Language Accessibility Platform',
    live_interpreter: 'Live Interpreter',
    emergency_mode: 'Emergency SOS',
    scenarios: 'Scenarios',
    learn_isl: 'Learn ISL',
    custom_trainer: 'Custom Training',
    history: 'History',
    analytics: 'Analytics',
    settings: 'Settings',
    waiting_hand: 'Waiting for hand...',
    hand_detected: 'Hand detected',
    analyzing_gesture: 'Analyzing gesture...',
    recognized: 'Recognized',
    unknown_gesture: 'Unknown Gesture',
    confidence: 'Confidence',
    fast_signing: 'Fast Signing Mode',
    fast_signing_desc: 'Continuous real-time gesture stabilization and auto-commit',
    sentence_builder: 'Sentence Builder',
    add_gesture: 'Add Gesture',
    delete_last: 'Delete Last',
    clear_all: 'Clear All',
    copy_text: 'Copy Text',
    speak_sentence: 'Speak Text',
    save_to_history: 'Save to History',
    demo_mode: 'DEMO MODE',
    real_ai_mode: 'REAL AI ARCHITECTURE',
    demo_mode_notice: 'Real Computer Vision Hand-Presence & ROI Heuristics active. Shows how gestures are parsed before neural network classification.',
    camera_flip: 'Flip Camera',
    high_contrast: 'High Contrast',
    large_text: 'Large Text',
    dark_mode: 'Dark Mode',
    emergency_title: 'Emergency Communication Terminal',
    emergency_desc: 'Urgent sign language translation with instant audio alerts and dispatch readiness.',
    share_location: 'Share Live Location (GPS)',
    emergency_contacts: 'Emergency Contacts',
    speak_emergency: 'Speak SOS Message',
    copy_emergency: 'Copy SOS Message',
    accuracy: 'Accuracy',
    target_sign: 'Target Sign',
    practice_title: 'ISL Learning Academy',
    practice_desc: 'Interactive visual guides and live camera feedback for Indian Sign Language.',
    training_title: 'Custom Gesture Sample Collection',
    training_desc: 'Collect normalized webcam landmark frames for future deep learning model training.',
    capture_samples: 'Capture 30 Samples',
    dataset_export: 'Export Dataset (JSON)',
    sih_badge: 'Smart India Hackathon (SIH) Accessibility Initiative'
  },
  hi: {
    app_title: 'साइनब्रिज AI',
    app_tagline: 'एआई-संचालित भारतीय सांकेतिक भाषा संचार एवं सुगम्यता मंच',
    live_interpreter: 'लाइव व्याख्याकार',
    emergency_mode: 'आपातकालीन सहायता',
    scenarios: 'परिदृश्य शब्दावली',
    learn_isl: 'सांकेतिक भाषा सीखें',
    custom_trainer: 'कस्टम प्रशिक्षण',
    history: 'इतिहास',
    analytics: 'एनालिटिक्स',
    settings: 'सेटिंग्स',
    waiting_hand: 'हाथ की प्रतीक्षा कर रहा है...',
    hand_detected: 'हाथ पहचाना गया',
    analyzing_gesture: 'मुद्रा का विश्लेषण हो रहा है...',
    recognized: 'पहचाना गया',
    unknown_gesture: 'अज्ञात मुद्रा',
    confidence: 'सटीकता विश्वास',
    fast_signing: 'फास्ट साइनिंग मोड',
    fast_signing_desc: 'निरंतर वास्तविक समय मुद्रा स्थिरीकरण और स्वतः-जोड़ें',
    sentence_builder: 'वाक्य निर्माता',
    add_gesture: 'मुद्रा जोड़ें',
    delete_last: 'अंतिम हटाएं',
    clear_all: 'सब साफ़ करें',
    copy_text: 'टेक्स्ट कॉपी करें',
    speak_sentence: 'आवाज़ में बोलें',
    save_to_history: 'इतिहास में सहेजें',
    demo_mode: 'डेमो मोड',
    real_ai_mode: 'वास्तविक एआई आर्किटेक्चर',
    demo_mode_notice: 'वास्तविक कंप्यूटर विज़न हैंड-प्रेजेंस और ROI सक्रिय है। तंत्रिका नेटवर्क वर्गीकरण से पहले मुद्रा पार्सिंग दर्शाता है।',
    camera_flip: 'कैमरा पलटें',
    high_contrast: 'उच्च कंट्रास्ट',
    large_text: 'बड़ा टेक्स्ट',
    dark_mode: 'डार्क मोड',
    emergency_title: 'आपातकालीन संचार टर्मिनल',
    emergency_desc: 'तत्काल ऑडियो अलर्ट और प्रेषण तत्परता के साथ तत्काल सांकेतिक भाषा अनुवाद।',
    share_location: 'स्थान साझा करें (GPS)',
    emergency_contacts: 'आपातकालीन संपर्क',
    speak_emergency: 'SOS संदेश बोलें',
    copy_emergency: 'SOS संदेश कॉपी करें',
    accuracy: 'सटीकता',
    target_sign: 'अभ्यास मुद्रा',
    practice_title: 'भारतीय सांकेतिक भाषा अकादमी',
    practice_desc: 'भारतीय सांकेतिक भाषा के लिए इंटरैक्टिव दृश्य निर्देश और लाइव कैमरा फीडबैक।',
    training_title: 'कस्टम मुद्रा डेटा संग्रह',
    training_desc: 'भविष्य के डीप लर्निंग मॉडल प्रशिक्षण के लिए वेबकैम फ्रेम कैप्चर करें।',
    capture_samples: '30 सैंपल कैप्चर करें',
    dataset_export: 'डेटासेट निर्यात करें (JSON)',
    sih_badge: 'स्मार्ट इंडिया हैकाथॉन (SIH) सुगम्यता पहल'
  },
  te: {
    app_title: 'సైన్‌బ్రిడ్జ్ AI',
    app_tagline: 'భారతీయ సంజ్ఞా భాష కమ్యూనికేషన్ & యాక్సెసిబిలిటీ ప్లాట్‌ఫామ్',
    live_interpreter: 'లైవ్ ఇంటర్‌ప్రిటర్',
    emergency_mode: 'అత్యవసర సహాయం',
    scenarios: 'విభాగాలు',
    learn_isl: 'ISL నేర్చుకోండి',
    custom_trainer: 'కస్టమ్ ట్రైనింగ్',
    history: 'చరిత్ర',
    analytics: 'విశ్లేషణలు',
    settings: 'సెట్టింగ్‌లు',
    waiting_hand: 'చేయి కోసం వేచి చూస్తోంది...',
    hand_detected: 'చేయి గుర్తించబడింది',
    analyzing_gesture: 'సంజ్ఞను విశ్లేషిస్తోంది...',
    recognized: 'గుర్తించబడింది',
    unknown_gesture: 'తెలియని సంజ్ఞ',
    confidence: 'ఖచ్చితత్వ శాతం',
    fast_signing: 'ఫాస్ట్ సైనింగ్ మోడ్',
    fast_signing_desc: 'నిరంతర సంజ్ఞ స్థిరీకరణ మరియు ఆటో-కమిట్',
    sentence_builder: 'వాక్య నిర్మాణం',
    add_gesture: 'సంజ్ఞను జోడించు',
    delete_last: 'చివరిది తొలగించు',
    clear_all: 'అన్నీ క్లియర్ చేయి',
    copy_text: 'టెక్స్ట్ కాపీ చేయి',
    speak_sentence: 'వాయిస్‌లో చదువు',
    save_to_history: 'చరిత్రలో భద్రపరుచు',
    demo_mode: 'డెమో మోడ్',
    real_ai_mode: 'నిజమైన AI ఆర్కిటెక్చర్',
    demo_mode_notice: 'నిజమైన కంప్యూటర్ విజన్ హ్యాండ్ డిటెక్షన్ యాక్టివ్‌గా ఉంది. న్యూరల్ నెట్‌వర్క్ వర్గీకరణకు ముందు సంజ్ఞల గుర్తింపును చూపుతుంది.',
    camera_flip: 'కెమెరా తిప్పు',
    high_contrast: 'హై కాంట్రాస్ట్',
    large_text: 'పెద్ద అక్షరాలు',
    dark_mode: 'డార్క్ మోడ్',
    emergency_title: 'అత్యవసర కమ్యూనికేషన్ టెర్మినల్',
    emergency_desc: 'తక్షణ ఆడియో హెచ్చరికలతో సంజ్ఞా భాష అత్యవసర అనువాదం.',
    share_location: 'లొకేషన్ షేర్ చేయి (GPS)',
    emergency_contacts: 'అత్యవసర కాంటాక్ట్‌లు',
    speak_emergency: 'SOS సందేశం చదువు',
    copy_emergency: 'SOS సందేశం కాపీ చేయి',
    accuracy: 'ఖచ్చితత్వం',
    target_sign: 'లక్ష్య సంజ్ఞ',
    practice_title: 'భారతీయ సంజ్ఞా భాష అకాడమీ',
    practice_desc: 'ఇండియన్ సైన్ లాంగ్వేజ్ కోసం ప్రత్యక్ష కెమెరా ఫీడ్‌బ్యాక్ మరియు గైడ్‌లు.',
    training_title: 'కస్టమ్ సంజ్ఞ డేటా సేకరణ',
    training_desc: 'భవిష్యత్ డీప్ లెర్నింగ్ మోడల్ ట్రైనింగ్ కోసం వెబ్‌క్యామ్ ఫ్రేమ్‌లను సేకరించండి.',
    capture_samples: '30 నమూనాలను తీసుకోండి',
    dataset_export: 'డేటాసెట్ ఎగుమతి (JSON)',
    sih_badge: 'స్మార్ట్ ఇండియా హ్యాకథాన్ (SIH) ప్రాజెక్ట్'
  }
};

export function getUIText(key: string, lang: LanguageCode = 'en'): string {
  return UI_TRANSLATIONS[lang]?.[key] || UI_TRANSLATIONS['en']?.[key] || key;
}

export function translateSign(gesture: string | null, lang: LanguageCode = 'en'): string {
  if (!gesture) return '';
  const sign = ISL_SIGNS.find(s => s.label.toLowerCase() === gesture.toLowerCase() || s.id.toLowerCase() === gesture.toLowerCase());
  if (!sign) return gesture;
  if (lang === 'hi') return sign.hindi;
  if (lang === 'te') return sign.telugu;
  return sign.label;
}

export function translateSentence(sentence: string, lang: LanguageCode = 'en'): string {
  if (!sentence || lang === 'en') return sentence;
  const words = sentence.trim().split(/\s+/);
  const translated = words.map(w => translateSign(w, lang));
  return translated.join(' ');
}

export function speakText(text: string, lang: LanguageCode = 'en', rate: number = 1.0, pitch: number = 1.0) {
  if (!('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported in this browser.');
    return;
  }

  window.speechSynthesis.cancel(); // Stop prior playback

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = Math.max(0.5, Math.min(2.0, rate));
  utterance.pitch = Math.max(0.5, Math.min(2.0, pitch));

  const langMap: Record<LanguageCode, string> = {
    en: 'en-IN',
    hi: 'hi-IN',
    te: 'te-IN'
  };
  utterance.lang = langMap[lang] || 'en-US';

  // Attempt to select specific voice if installed
  const voices = window.speechSynthesis.getVoices();
  const matchedVoice = voices.find(v => v.lang.startsWith(utterance.lang) || v.lang.replace('_', '-').startsWith(utterance.lang));
  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  window.speechSynthesis.speak(utterance);
}

export function stopSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
