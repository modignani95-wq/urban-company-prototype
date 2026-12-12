import React, { useRef, useState } from 'react';
import { Camera, Mic, MicOff, Sparkles, X, ArrowRight } from 'lucide-react';
import type { VoiceChip } from '../types/uc';

export const MENTOR_SCENARIOS = [
  "Greasy kitchen + sticky chimney, don't want to empty cabinets",
  'Yellow bathroom stains + leaking tap before guests arrive',
  'AC not cooling well + dusty ceiling fans',
];

export const CATEGORY_CHIPS = [
  'Kitchen',
  'Bathroom',
  'AC',
  'Sofa/Carpet',
  'Plumber',
  'Electrician',
  'Salon',
  'Appliances',
  'Pest Control',
  'Full Home',
  'Carpenter',
];

interface EntryBarProps {
  query: string;
  onQueryChange: (val: string) => void;
  onSubmitQuery: (text: string, imageBase64?: string, imageMime?: string) => void;
  onSelectCategory: (category: string) => void;
  activeCategory: string | null;
  isLoading: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

export const EntryBar: React.FC<EntryBarProps> = ({
  query,
  onQueryChange,
  onSubmitQuery,
  onSelectCategory,
  activeCategory,
  isLoading,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<{ dataUrl: string; mime: string; name: string } | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceChips, setVoiceChips] = useState<VoiceChip[]>([]);
  const [editingChipId, setEditingChipId] = useState<string | null>(null);
  const [speechNote, setSpeechNote] = useState<string | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setImagePreview({ dataUrl: result, mime: file.type || 'image/jpeg', name: file.name });
      onSubmitQuery(query || `Inspect uploaded photo (${file.name})`, result, file.type || 'image/jpeg');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const toggleVoice = () => {
    setSpeechNote(null);
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        start: () => void;
        stop: () => void;
        onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        start: () => void;
        stop: () => void;
        onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
      };
    };

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechNote('Voice input is supported in Chrome/Edge/Safari. You can type or tap a scenario below.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const transcript = event.results[0]?.[0]?.transcript || '';
      const words = transcript
        .split(/\s+/)
        .map((w) => w.trim())
        .filter(Boolean);
      const chips: VoiceChip[] = words.map((w, idx) => ({
        id: `vc-${Date.now()}-${idx}`,
        text: w,
      }));
      setVoiceChips(chips);
      onQueryChange(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => {
      setIsListening(false);
      setSpeechNote('Could not capture voice clearly. Please try again or type.');
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.start();
  };

  const updateVoiceChip = (id: string, newText: string) => {
    const updated = voiceChips
      .map((c) => (c.id === id ? { ...c, text: newText } : c))
      .filter((c) => c.text.trim().length > 0);
    setVoiceChips(updated);
    onQueryChange(updated.map((c) => c.text).join(' '));
  };

  const removeVoiceChip = (id: string) => {
    const updated = voiceChips.filter((c) => c.id !== id);
    setVoiceChips(updated);
    onQueryChange(updated.map((c) => c.text).join(' '));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() && !imagePreview) return;
    onSubmitQuery(query.trim(), imagePreview?.dataUrl, imagePreview?.mime);
  };

  return (
    <section className="entry-section" aria-label="Service scope input">
      <form className="entry-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          className="entry-input"
          placeholder="Describe what you need done (or snap a photo)..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          aria-label="Describe what you need done"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={handlePhotoChange}
        />
        <button
          type="button"
          className="icon-btn"
          title="Photo-to-Scope: Upload room or appliance photo"
          aria-label="Upload photo for scope"
          onClick={() => fileInputRef.current?.click()}
        >
          <Camera size={18} />
        </button>
        <button
          type="button"
          className={`icon-btn ${isListening ? 'listening' : ''}`}
          title="Voice-to-Chips: Speak your request"
          aria-label="Voice input"
          onClick={toggleVoice}
        >
          {isListening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
        <button
          type="submit"
          className="go-btn"
          disabled={isLoading || (!query.trim() && !imagePreview)}
        >
          {isLoading ? '...' : 'Scope'}
        </button>
      </form>

      {speechNote && (
        <div style={{ fontSize: 11.5, color: 'var(--uc-text-muted)', paddingLeft: 4 }}>
          {speechNote}
        </div>
      )}

      {voiceChips.length > 0 && (
        <div className="voice-chips-box">
          <div className="voice-chips-header">
            <span>Tap any word to fix misheard speech:</span>
            <button
              type="button"
              style={{ border: 'none', background: 'none', color: 'var(--uc-accent)', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
              onClick={() => onSubmitQuery(voiceChips.map((c) => c.text).join(' '))}
            >
              Scope these words →
            </button>
          </div>
          <div className="voice-chips-list">
            {voiceChips.map((chip) => (
              <span key={chip.id} className="voice-chip">
                {editingChipId === chip.id ? (
                  <input
                    className="voice-chip-input"
                    autoFocus
                    defaultValue={chip.text}
                    onBlur={(e) => {
                      updateVoiceChip(chip.id, e.target.value);
                      setEditingChipId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        updateVoiceChip(chip.id, (e.target as HTMLInputElement).value);
                        setEditingChipId(null);
                      }
                    }}
                  />
                ) : (
                  <span onClick={() => setEditingChipId(chip.id)}>{chip.text}</span>
                )}
                <X
                  size={12}
                  style={{ color: 'var(--uc-text-subtle)' }}
                  onClick={() => removeVoiceChip(chip.id)}
                />
              </span>
            ))}
          </div>
        </div>
      )}

      {imagePreview && (
        <div className="photo-preview-bar">
          <img src={imagePreview.dataUrl} alt="Uploaded room preview" className="photo-thumb" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Photo attached: {imagePreview.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--uc-text-muted)' }}>
              Add a short note above or tap Scope to re-run
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Remove photo"
            onClick={() => setImagePreview(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Row 1: 3 Mentor Test Pills */}
      <div>
        <div className="row-label">Try a Real Scenario</div>
        <div className="scenarios-scroll">
          {MENTOR_SCENARIOS.map((scenario) => (
            <button
              key={scenario}
              type="button"
              className="scenario-pill"
              onClick={() => {
                onQueryChange(scenario);
                onSubmitQuery(scenario);
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Sparkles size={13} style={{ color: 'var(--uc-accent)', flexShrink: 0 }} />
                <span>{scenario}</span>
              </span>
              <ArrowRight size={13} style={{ color: 'var(--uc-text-subtle)', flexShrink: 0 }} />
            </button>
          ))}
        </div>
      </div>

      {/* Row 2: Horizontal Category Chips */}
      <div>
        <div className="row-label">Core Categories</div>
        <div className="categories-scroll" role="tablist" aria-label="UC Core Categories">
          {CATEGORY_CHIPS.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              className={`cat-chip ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => onSelectCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
