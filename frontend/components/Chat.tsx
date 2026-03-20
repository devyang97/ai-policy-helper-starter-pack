'use client';
import { useState, useRef, useEffect } from 'react';
import { askQuestion, AskResponse } from '@/lib/api';

interface Message {
  role: 'user' | 'ai';
  text?: string;
  response?: AskResponse;
  thinking?: boolean;
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: 'Hi! Ask me anything about company policies — returns, shipping, warranties, and more.' }
  ]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [openChunks, setOpenChunks] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const toggleChunk = (key: string) => {
    setOpenChunks(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const send = async () => {
    const q = query.trim();
    if (!q || loading) return;

    setMessages(prev => [...prev, { role: 'user', text: q }, { role: 'ai', thinking: true }]);
    setQuery('');
    setLoading(true);

    try {
      const res = await askQuestion(q);
      setMessages(prev => [
        ...prev.slice(0, -1),
        { role: 'ai', response: res }
      ]);
    } catch {
      setMessages(prev => [
        ...prev.slice(0, -1),
        { role: 'ai', text: '✗ Failed to get a response — is the backend running?' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="chat-header">
        <div className="chat-header-dot" />
        <div className="chat-header-title">Policy Assistant</div>
        <div className="chat-header-sub">· ask about returns, shipping, warranties</div>
      </div>

      <div className="messages">
        {messages.map((msg, i) => (
          <div key={i} className={`msg ${msg.role === 'user' ? 'user' : ''}`}>
            <div className={`avatar ${msg.role === 'ai' ? 'ai' : 'user'}`}>
              {msg.role === 'ai' ? 'AI' : 'U'}
            </div>

            <div className={`bubble ${msg.role === 'user' ? 'user' : ''}`}>
              {msg.thinking && (
                <div className="thinking">
                  <span /><span /><span />
                </div>
              )}

              {msg.text && <div>{msg.text}</div>}

              {msg.response && (
                <>
                  <div className="answer-text">{msg.response.answer}</div>

                  {msg.response.citations.length > 0 && (
                    <>
                      <div className="citations-label">Sources</div>
                      <div className="citations">
                        {msg.response.citations.map((c, ci) => {
                          const key = `${i}-${ci}`;
                          return (
                            <div key={key}>
                              <div
                                className={`citation-chip ${openChunks[key] ? 'open' : ''}`}
                                onClick={() => toggleChunk(key)}
                              >
                                {c.title}{c.section ? ` · ${c.section}` : ''}
                              </div>
                              {msg.response?.chunks[ci] && (
                                <div className={`chunk-text ${openChunks[key] ? 'open' : ''}`}>
                                  {msg.response.chunks[ci].text}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="input-area">
        <div className="input-wrap">
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Ask about company policies..."
            disabled={loading}
          />
          <button className="send-btn" onClick={send} disabled={loading}>↑</button>
        </div>
      </div>
    </>
  );
}