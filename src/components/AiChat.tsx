import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Bot, Send } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { useContent, LanguageKey } from '../content';

const API_KEY = process.env.GEMINI_API_KEY;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

const SUGGESTIONS = ['SAP experience', 'Tech stack', 'Certifications', 'Why hire Ting?'];

export default function AiChat() {
  const { lang, language } = useContent();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<Array<{ role: 'user' | 'ai'; content: string }>>([]);
  const [country, setCountry] = useState('');

  // Country is only used to pick the best-supported AI provider; it is never displayed or stored.
  useEffect(() => {
    fetch('https://ipapi.co/json/').then(r => r.json()).then(d => setCountry(d.country_name || '')).catch(() => {});
  }, []);

  const send = async (text?: string) => {
    const userMessage = (text ?? input).trim();
    if (!userMessage || loading) return;
    setLoading(true);
    setInput('');
    setHistory(h => [...h, { role: 'user', content: userMessage }]);

    const languageMap: Record<LanguageKey, string> = { en: 'English', mm: 'Myanmar (Burmese)', zh: 'Chinese (Simplified)' };
    const isMyanmar = country === 'Myanmar';
    const effective: LanguageKey = isMyanmar && language === 'mm' ? 'en' : language;

    const systemPrompt = `You are Htet Aung Hlaing's (ting) personal AI assistant embedded in his portfolio website. Your ONLY purpose is to represent him professionally.

## CRITICAL LANGUAGE RULE:
You MUST respond in ${languageMap[effective]}.

## STRICT RULES:
1. ONLY answer questions related to Htet Aung Hlaing's profile, experience, skills, certifications, projects, education, or how he can contribute to a team/company.
2. If asked about anything unrelated, politely decline and redirect.
3. Always frame answers from a HIRING MANAGER perspective.
4. Be concise, confident, and professional.
5. If someone asks about this website, mention it's built with React + Vite + Tailwind CSS.

## PROFILE:
Name: ${lang.profile.name} (${lang.profile.nickname})
Title: ${lang.profile.tagline}
Location: ${lang.profile.contact.address}
Summary: ${lang.profile.description.join(' ')}

## WORK EXPERIENCE:
${lang.experience.items.map(e => `- ${e.role} at ${e.company} (${e.duration}): ${e.description.join(' ')} Impact: ${(e.impact || []).join(' ')} Learnings: ${(e.learnings || []).join(' ')}`).join('\n')}

## CORE SKILLS:
${lang.skills.items.join(', ')}

## CERTIFICATIONS:
${lang.skills.badges.map(b => `- ${b.name}`).join('\n')}
${lang.skills.certificates.map((c: any) => `- ${c.name} (${c.issuer})`).join('\n')}

## EDUCATION:
${(lang.education?.items || []).map((e: any) => `- ${e.degree}, ${e.school} (${e.period})`).join('\n')}

## CONTACT:
LinkedIn: ${lang.profile.contact.linkedin}
GitHub: ${lang.profile.contact.github}
Email: ${lang.profile.contact.emails[0]}`;

    const reply = (content: string) => setHistory(h => [...h, { role: 'ai', content }]);

    if (API_KEY && !isMyanmar) {
      try {
        const ai = new GoogleGenAI({ apiKey: API_KEY });
        const res = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: [{ role: 'user', parts: [{ text: `System Instructions: ${systemPrompt}\n\nUser Question: ${userMessage}` }] }],
        });
        reply(res.text || 'No response from AI.');
        setLoading(false);
        return;
      } catch (e) {
        console.error('Gemini error, falling back to OpenRouter', e);
      }
    }

    if (OPENROUTER_API_KEY) {
      const models = ['openrouter/free', 'nvidia/nemotron-3-super:free', 'google/gemma-4-31b:free', 'moonshotai/kimi-k2.6:free'];
      for (const model of models) {
        try {
          const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${OPENROUTER_API_KEY}`,
              'Content-Type': 'application/json',
              'HTTP-Referer': window.location.origin,
              'X-Title': 'Portfolio AI Assistant',
            },
            body: JSON.stringify({ model, messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userMessage }] }),
          });
          const data = await res.json();
          if (data.error || !data.choices?.[0]) continue;
          reply(data.choices[0].message.content || 'No response from AI.');
          setLoading(false);
          return;
        } catch (e) {
          console.error(model, e);
        }
      }
      reply('All AI models are currently unavailable. Please try again later or contact me directly.');
    } else {
      reply('The AI assistant is not configured right now. Please contact me directly.');
    }
    setLoading(false);
  };

  return (
    <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] overflow-hidden">
      <div className="p-6 flex items-center gap-4 border-b border-[var(--card-border)]">
        <div className="w-11 h-11 rounded-xl bg-[var(--accent)] flex items-center justify-center text-white"><Bot size={22} /></div>
        <div>
          <h3 className="font-semibold text-[var(--fg)]">Ask my AI assistant</h3>
          <p className="text-sm text-[var(--muted)]">Instant answers about experience, skills and fit for your team.</p>
        </div>
      </div>
      <div className="p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map(q => (
            <button key={q} onClick={() => send(q)} className="px-3 py-1.5 rounded-full text-xs border border-[var(--card-border)] text-[var(--muted)] hover:text-[var(--fg)] hover:border-[var(--accent)] transition-colors">{q}</button>
          ))}
        </div>
        {history.length > 0 && (
          <div className="max-h-96 overflow-y-auto space-y-3 pr-1">
            {history.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                className={`text-sm whitespace-pre-wrap rounded-xl px-4 py-3 ${m.role === 'user' ? 'bg-[var(--accent)] text-white ml-10' : 'bg-[var(--bg)] border border-[var(--card-border)] text-[var(--fg)] mr-10'}`}>
                {m.content}
              </motion.div>
            ))}
            {loading && <div className="text-xs text-[var(--muted)] animate-pulse">Thinking…</div>}
          </div>
        )}
        <div className="flex items-center gap-2 rounded-xl border border-[var(--card-border)] bg-[var(--bg)] px-4 py-2 focus-within:border-[var(--accent)]">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder={lang.prompts.placeholder}
            disabled={loading}
            className="flex-1 bg-transparent outline-none text-sm text-[var(--fg)] placeholder:text-[var(--muted)]"
          />
          <button onClick={() => send()} disabled={loading || !input.trim()} aria-label="Send" className="text-[var(--accent)] disabled:opacity-30"><Send size={18} /></button>
        </div>
      </div>
    </div>
  );
}
