import React, { useState, useEffect } from 'react';
import { 
  History, 
  Trash2, 
  Copy, 
  Download, 
  Volume2, 
  Check, 
  Sparkles, 
  MessageSquare,
  FileText
} from 'lucide-react';
import { AccessibilitySettings, SentenceItem } from '../types';
import { StorageService } from '../services/storage';
import { getUIText, speakText } from '../services/translations';

interface HistoryTranscriptsProps {
  settings: AccessibilitySettings;
}

export const HistoryTranscripts: React.FC<HistoryTranscriptsProps> = ({ settings }) => {
  const lang = settings.language;
  const [historyItems, setHistoryItems] = useState<SentenceItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setHistoryItems(StorageService.getHistory());
  }, []);

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = (id: string) => {
    const updated = StorageService.deleteHistoryItem(id);
    setHistoryItems(updated);
  };

  const handleClearAll = () => {
    StorageService.clearHistory();
    setHistoryItems([]);
  };

  const handleDownloadTranscript = () => {
    if (historyItems.length === 0) return;
    
    let content = `=== SIGNBRIDGE AI - ACCESSIBILITY TRANSCRIPT LOG ===\nGenerated on: ${new Date().toLocaleString()}\nTotal Sentences: ${historyItems.length}\n\n`;

    historyItems.forEach((item, index) => {
      const date = new Date(item.timestamp).toLocaleTimeString();
      content += `[${index + 1}] (${date})\n`;
      content += `EN: ${item.text}\n`;
      if (item.hindiText) content += `HI: ${item.hindiText}\n`;
      if (item.teluguText) content += `TE: ${item.teluguText}\n`;
      content += `----------------------------------------------------\n`;
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `signbridge_transcript_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-6 h-6 text-blue-600" />
            <span>Conversation History & Transcripts</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Persisted logs of all constructed ISL communication sessions with multi-language export.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="download-transcript-btn"
            onClick={handleDownloadTranscript}
            disabled={historyItems.length === 0}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-transform active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>Download Transcript (.txt)</span>
          </button>

          <button
            id="clear-all-history-btn"
            onClick={handleClearAll}
            disabled={historyItems.length === 0}
            className="px-3 py-2 border border-slate-200 dark:border-slate-800 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 rounded-xl text-xs font-semibold disabled:opacity-40"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* History Items List */}
      <div className="space-y-3">
        {historyItems.map((item, idx) => {
          const formattedTime = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const formattedDate = new Date(item.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });

          return (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-400">
                    #{historyItems.length - idx} &bull; {formattedDate}, {formattedTime}
                  </span>
                  {item.category && (
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      {item.category}
                    </span>
                  )}
                </div>

                <p className="text-base font-bold text-slate-900 dark:text-white">
                  {item.text}
                </p>

                {(item.hindiText || item.teluguText) && (
                  <div className="text-xs text-slate-500 dark:text-slate-400 space-x-3 pt-1">
                    {item.hindiText && <span className="font-semibold text-blue-600 dark:text-blue-400">हिंदी: {item.hindiText}</span>}
                    {item.teluguText && <span className="font-semibold text-sky-600 dark:text-sky-400">తెలుగు: {item.teluguText}</span>}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 pt-2 md:pt-0 border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => speakText(item.text, lang, settings.speechRate, settings.speechPitch)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                  title="Speak sentence"
                >
                  <Volume2 className="w-4 h-4 text-blue-600" />
                </button>

                <button
                  onClick={() => handleCopy(item.id, item.text)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                  title="Copy text"
                >
                  {copiedId === item.id ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-red-600"
                  title="Delete log"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {historyItems.length === 0 && (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs">
            <MessageSquare className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
            <h3 className="font-bold text-base text-slate-700 dark:text-slate-300">No Conversations Recorded</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Construct words and sentences using the Live Interpreter or Scenarios and save them to build your history log.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
