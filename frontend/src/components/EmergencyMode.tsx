import React, { useState, useEffect, useRef } from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Flame, 
  HeartPulse, 
  Siren, 
  PhoneCall, 
  MapPin, 
  Volume2, 
  Copy, 
  Check, 
  Plus, 
  Trash2, 
  Send,
  AlertCircle,
  ExternalLink,
  Camera
} from 'lucide-react';
import { AccessibilitySettings, EmergencyContact, GestureResult } from '../types';
import { StorageService } from '../services/storage';
import { getUIText, speakText, stopSpeech, translateSign } from '../services/translations';
import { gestureService } from '../services/gestureRecognition';

interface EmergencyModeProps {
  settings: AccessibilitySettings;
  updateSettings: (newSettings: Partial<AccessibilitySettings>) => void;
  activeSosSign?: string | null;
  onDismissSos?: () => void;
}

export const EmergencyMode: React.FC<EmergencyModeProps> = ({
  settings,
  updateSettings,
  activeSosSign,
  onDismissSos
}) => {
  const lang = settings.language;
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [newContactName, setNewContactName] = useState<string>('');
  const [newContactPhone, setNewContactPhone] = useState<string>('');
  const [newContactRel, setNewContactRel] = useState<string>('Family');
  const [showAddContact, setShowAddContact] = useState<boolean>(false);

  // Active Alert State
  const [currentAlertSign, setCurrentAlertSign] = useState<string | null>(activeSosSign || null);
  const [copiedAlert, setCopiedAlert] = useState<boolean>(false);
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Mini emergency camera stream
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [emergencyResult, setEmergencyResult] = useState<GestureResult>({
    handDetected: false,
    gesture: null,
    confidence: 0,
    status: 'waiting'
  });

  const EMERGENCY_PRESETS = [
    { id: 'help', label: 'HELP', icon: AlertTriangle, color: 'bg-red-600 hover:bg-red-700', textEn: 'I need urgent help! Please send assistance immediately.', textHi: 'मुझे तत्काल मदद की आवश्यकता है! कृपया तुरंत सहायता भेजें।', textTe: 'నాకు తక్షణ సహాయం కావాలి! దయచేసి వెంటనే సహాయం పంపండి.' },
    { id: 'medical_emergency', label: 'MEDICAL EMERGENCY', icon: HeartPulse, color: 'bg-rose-600 hover:bg-rose-700', textEn: 'Medical emergency! Immediate medical attention required.', textHi: 'चिकित्सा आपातकाल! तत्काल चिकित्सा ध्यान देने की आवश्यकता है।', textTe: 'వైద్య అత్యవసర పరిస్థితి! వెంటనే వైద్య సహాయం అవసరం.' },
    { id: 'danger', label: 'DANGER', icon: ShieldAlert, color: 'bg-amber-600 hover:bg-amber-700', textEn: 'I am in severe danger! Immediate rescue required.', textHi: 'मैं गंभीर खतरे में हूँ! तत्काल बचाव की आवश्यकता है।', textTe: 'నేను తీవ్ర ప్రమాదంలో ఉన్నాను! వెంటనే రక్షించండి.' },
    { id: 'police', label: 'POLICE', icon: Siren, color: 'bg-blue-600 hover:bg-blue-700', textEn: 'Urgent Police dispatch needed. Send law enforcement to my location.', textHi: 'तत्काल पुलिस प्रेषण की आवश्यकता है। मेरे स्थान पर पुलिस भेजें।', textTe: 'పోలీస్ సహాయం వెంటనే కావాలి. నా లొకేషన్‌కు పోలీసులను పంపండి.' },
    { id: 'ambulance', label: 'AMBULANCE', icon: HeartPulse, color: 'bg-emerald-600 hover:bg-emerald-700', textEn: 'Ambulance needed immediately for patient transport.', textHi: 'मरीज के परिवहन के लिए तत्काल एम्बुलेंस की आवश्यकता है।', textTe: 'రోగిని ఆసుపత్రికి చేర్చడానికి వెంటనే అంబులెన్స్ కావాలి.' },
    { id: 'fire', label: 'FIRE', icon: Flame, color: 'bg-orange-600 hover:bg-orange-700', textEn: 'Fire outbreak! Fire brigade needed immediately.', textHi: 'आग लग गई है! दमकल विभाग की तुरंत आवश्यकता है।', textTe: 'మంటలు చెలరేగాయి! వెంటనే ఫైర్ ఇంజిన్ పంపండి.' }
  ];

  useEffect(() => {
    setContacts(StorageService.getContacts());
  }, []);

  useEffect(() => {
    if (activeSosSign) {
      setCurrentAlertSign(activeSosSign);
      handleTriggerSOS(activeSosSign);
    }
  }, [activeSosSign]);

  // Request real GPS coordinates via browser Geolocation API
  const handleGetGPS = () => {
    setGpsLoading(true);
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      setGpsLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLocation({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          accuracy: Math.round(pos.coords.accuracy)
        });
        setGpsLoading(false);
      },
      (err) => {
        setGpsError('Unable to retrieve location coordinates. Please grant GPS permission.');
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleTriggerSOS = (signLabel: string) => {
    setCurrentAlertSign(signLabel);
    const preset = EMERGENCY_PRESETS.find(p => p.label === signLabel) || EMERGENCY_PRESETS[0];
    const textToSpeak = lang === 'hi' ? preset.textHi : lang === 'te' ? preset.textTe : preset.textEn;
    speakText(`EMERGENCY ALERT: ${textToSpeak}`, lang, 1.1, 1.2);
    if (!gpsLocation) {
      handleGetGPS();
    }
  };

  const getActiveBroadcastMessage = () => {
    if (!currentAlertSign) return '';
    const preset = EMERGENCY_PRESETS.find(p => p.label === currentAlertSign) || EMERGENCY_PRESETS[0];
    const text = lang === 'hi' ? preset.textHi : lang === 'te' ? preset.textTe : preset.textEn;
    let msg = `[SOS ALERT - SIGNBRIDGE ISL ACCESSIBILITY]\nTYPE: ${currentAlertSign}\nMESSAGE: ${text}`;
    if (gpsLocation) {
      msg += `\nCOORDINATES: ${gpsLocation.lat}, ${gpsLocation.lng} (Accuracy: ~${gpsLocation.accuracy}m)\nMAP LINK: https://maps.google.com/?q=${gpsLocation.lat},${gpsLocation.lng}`;
    }
    return msg;
  };

  const handleCopyBroadcast = async () => {
    const msg = getActiveBroadcastMessage();
    if (!msg) return;
    await navigator.clipboard.writeText(msg);
    setCopiedAlert(true);
    setTimeout(() => setCopiedAlert(false), 2000);
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim() || !newContactPhone.trim()) return;
    const item: EmergencyContact = {
      id: `contact_${Date.now()}`,
      name: newContactName.trim(),
      phone: newContactPhone.trim(),
      relationship: newContactRel,
      notifyOnSOS: true
    };
    const updated = [...contacts, item];
    setContacts(updated);
    StorageService.saveContacts(updated);
    setNewContactName('');
    setNewContactPhone('');
    setShowAddContact(false);
  };

  const handleDeleteContact = (id: string) => {
    const updated = contacts.filter(c => c.id !== id);
    setContacts(updated);
    StorageService.saveContacts(updated);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top Urgent Emergency Header */}
      <div className="bg-red-600 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 animate-pulse">
            <AlertTriangle className="w-8 h-8 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black tracking-tight">{getUIText('emergency_title', lang)}</h1>
              <span className="bg-red-950/80 text-red-200 text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                High Priority
              </span>
            </div>
            <p className="text-xs sm:text-sm text-red-100 mt-1 max-w-xl">
              {getUIText('emergency_desc', lang)}
            </p>
          </div>
        </div>

        <button
          id="get-gps-coords-header-btn"
          onClick={handleGetGPS}
          disabled={gpsLoading}
          className="px-4 py-2.5 bg-white text-red-700 hover:bg-red-50 text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition-transform active:scale-95 shrink-0"
        >
          <MapPin className="w-4 h-4 text-red-600" />
          <span>{gpsLoading ? 'Acquiring GPS...' : gpsLocation ? `GPS: ${gpsLocation.lat}, ${gpsLocation.lng}` : getUIText('share_location', lang)}</span>
        </button>
      </div>

      {/* Prominent Active SOS Alert Banner when triggered */}
      {currentAlertSign && (
        <div className="border-2 border-red-500 bg-red-50/80 dark:bg-red-950/60 rounded-2xl p-6 shadow-lg space-y-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-red-200 dark:border-red-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-red-600 text-white animate-pulse">
                <Siren className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-extrabold tracking-widest uppercase text-red-600 dark:text-red-400">
                  ACTIVE SOS BROADCAST
                </span>
                <h2 className="text-3xl font-black text-slate-900 dark:text-white">
                  {currentAlertSign} ({translateSign(currentAlertSign, lang)})
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="sos-speak-urgent-btn"
                onClick={() => handleTriggerSOS(currentAlertSign)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm"
              >
                <Volume2 className="w-4 h-4" />
                <span>{getUIText('speak_emergency', lang)}</span>
              </button>
              <button
                id="sos-copy-urgent-btn"
                onClick={handleCopyBroadcast}
                className="px-4 py-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-white border border-red-300 dark:border-red-700 hover:bg-slate-50 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm"
              >
                {copiedAlert ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                <span>{copiedAlert ? 'Copied SOS' : getUIText('copy_emergency', lang)}</span>
              </button>
              <button
                id="dismiss-sos-btn"
                onClick={() => {
                  stopSpeech();
                  setCurrentAlertSign(null);
                  if (onDismissSos) onDismissSos();
                }}
                className="px-3 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors"
              >
                Dismiss SOS
              </button>
            </div>
          </div>

          {/* Broadcast payload preview */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-red-200 dark:border-red-800 font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
            {getActiveBroadcastMessage()}
          </div>

          {/* Transparent External Action Notice */}
          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-3 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Accessibility Prototype Note:</strong> External emergency SMS/Call dispatch APIs are prototype placeholders. Real 112/911 integrations connect through certified telecom gateway Webhooks.
            </span>
          </div>
        </div>
      )}

      {/* Emergency Preset Quick-Trigger Grid */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-red-600" />
          <span>Quick Emergency Gesture Broadcasts</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {EMERGENCY_PRESETS.map(preset => {
            const Icon = preset.icon;
            const isSelected = currentAlertSign === preset.label;
            return (
              <div
                key={preset.id}
                id={`emergency-card-${preset.id}`}
                className={`rounded-2xl border p-5 space-y-3 transition-all ${
                  isSelected 
                    ? 'border-red-500 bg-red-50/80 dark:bg-red-950/50 shadow-md ring-2 ring-red-500' 
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-red-300 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-xl text-white ${preset.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    ISL Sign
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    {preset.label}
                  </h3>
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                    {lang === 'hi' ? preset.textHi : lang === 'te' ? preset.textTe : preset.textEn}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    id={`trigger-sos-btn-${preset.id}`}
                    onClick={() => handleTriggerSOS(preset.label)}
                    className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition-transform active:scale-95"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Broadcast SOS</span>
                  </button>
                  <button
                    id={`speak-preset-btn-${preset.id}`}
                    onClick={() => speakText(lang === 'hi' ? preset.textHi : lang === 'te' ? preset.textTe : preset.textEn, lang)}
                    className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                    title="Speak text aloud"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Emergency Contacts & Placeholder Dispatch Integration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
        
        {/* Emergency Contacts Management */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {getUIText('emergency_contacts', lang)}
              </h3>
            </div>
            <button
              id="toggle-add-contact-btn"
              onClick={() => setShowAddContact(!showAddContact)}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add Contact</span>
            </button>
          </div>

          {/* Add Contact Form */}
          {showAddContact && (
            <form onSubmit={handleAddContact} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  id="new-contact-name"
                  type="text"
                  placeholder="Contact Name"
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  required
                />
                <input
                  id="new-contact-phone"
                  type="tel"
                  placeholder="Phone Number (+91...)"
                  value={newContactPhone}
                  onChange={(e) => setNewContactPhone(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  required
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <select
                  id="new-contact-rel"
                  value={newContactRel}
                  onChange={(e) => setNewContactRel(e.target.value)}
                  className="px-2 py-1 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                >
                  <option value="Family">Family / Guardian</option>
                  <option value="Doctor">Doctor / Hospital</option>
                  <option value="Police">Police Station</option>
                  <option value="Friend">Friend / Colleague</option>
                </select>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddContact(false)}
                    className="px-3 py-1 text-xs text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-bold"
                  >
                    Save Contact
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Contact List */}
          <div className="space-y-2">
            {contacts.map(c => (
              <div
                key={c.id}
                id={`contact-row-${c.id}`}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">{c.name}</span>
                    <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-400">
                      {c.relationship}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{c.phone}</p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${c.phone}`}
                    className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100 text-xs font-bold flex items-center gap-1"
                    title="Direct Call"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                  </a>
                  <button
                    id={`delete-contact-btn-${c.id}`}
                    onClick={() => handleDeleteContact(c.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600"
                    title="Remove contact"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dispatch API & Integration Hub (Explicitly Transparent Prototype) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ExternalLink className="w-5 h-5 text-blue-600" />
              <span>National Dispatch & Webhook Gateways</span>
            </h3>
            <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold px-2 py-0.5 rounded uppercase">
              Prototype Staging
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            For field deployment in hospitals, railway stations, and police kiosks, the SOS terminal triggers downstream webhooks:
          </p>

          <div className="space-y-2 font-mono text-xs">
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-slate-700 dark:text-slate-300 font-bold">112 ERSS API Gateway</span>
                <p className="text-[11px] text-slate-400">POST /api/v1/sos/dispatch (ISD 91 compliant)</p>
              </div>
              <span className="text-green-500 font-bold text-[11px]">Ready</span>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-slate-700 dark:text-slate-300 font-bold">SMS / WhatsApp Broadcast</span>
                <p className="text-[11px] text-slate-400">Twilio / Karix SMS Gateway Payload</p>
              </div>
              <span className="text-green-500 font-bold text-[11px]">Ready</span>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-slate-700 dark:text-slate-300 font-bold">Smart Kiosk Alarm Siren</span>
                <p className="text-[11px] text-slate-400">GPIO / MQTT Relay Trigger</p>
              </div>
              <span className="text-green-500 font-bold text-[11px]">Ready</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
