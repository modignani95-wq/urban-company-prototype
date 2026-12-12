import React, { useState, useEffect } from 'react';
import { HelpCircle, Send } from 'lucide-react';
import type { AIConfig, DoubtQA, UCServiceItem } from '../types/uc';
import { answerDoubtGrounded } from '../services/hybridRouter';

interface DoubtBusterProps {
  service: UCServiceItem;
  starterDoubts: DoubtQA[];
  aiConfig: AIConfig;
}

export const DoubtBuster: React.FC<DoubtBusterProps> = ({
  service,
  starterDoubts,
  aiConfig,
}) => {
  const [customQ, setCustomQ] = useState('');
  const [activeQ, setActiveQ] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setActiveQ(null);
    setAnswer(null);
    setCustomQ('');
  }, [service.service_id]);

  const askQuestion = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    setActiveQ(trimmed);
    setLoading(true);
    const res = await answerDoubtGrounded({
      question: trimmed,
      service,
      config: aiConfig,
    });
    setAnswer(res);
    setLoading(false);
  };

  return (
    <section className="doubt-drawer" aria-label="Contextual AI Doubt-Buster">
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700 }}>
        <HelpCircle size={15} style={{ color: 'var(--uc-accent)' }} />
        <span>Still unsure? Quick doubts:</span>
      </div>

      <div className="chip-wrap">
        {starterDoubts.slice(0, 3).map((d) => (
          <button
            key={d.question}
            type="button"
            className={`refine-chip ${activeQ === d.question ? 'active' : ''}`}
            onClick={() => askQuestion(d.question)}
          >
            {d.question}
          </button>
        ))}
      </div>

      {answer && (
        <div className="doubt-answer">
          {loading ? 'Checking catalog details...' : answer}
        </div>
      )}

      <form
        className="doubt-input-row"
        onSubmit={(e) => {
          e.preventDefault();
          askQuestion(customQ);
          setCustomQ('');
        }}
      >
        <input
          type="text"
          className="doubt-input"
          placeholder="Ask any scope or prep doubt..."
          value={customQ}
          onChange={(e) => setCustomQ(e.target.value)}
        />
        <button
          type="submit"
          className="go-btn"
          style={{ height: 36 }}
          disabled={loading || !customQ.trim()}
          aria-label="Ask doubt"
        >
          <Send size={14} />
        </button>
      </form>
    </section>
  );
};
