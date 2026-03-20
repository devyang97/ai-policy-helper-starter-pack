'use client';
import { useState, useEffect } from 'react';
import { ingestDocs, getMetrics, MetricsResponse } from '@/lib/api';

export default function AdminPanel() {
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [ingestMsg, setIngestMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    try {
      const m = await getMetrics();
      setMetrics(m);
    } catch {
      setError('Failed to load metrics');
    }
  };

  const ingest = async () => {
    setBusy(true);
    setIngestMsg(null);
    setError(null);
    try {
      const result = await ingestDocs();
      setIngestMsg(`✓ ${result.indexed_docs} docs · ${result.indexed_chunks} chunks indexed`);
      await refresh();
    } catch {
      setError('✗ Ingestion failed — is the backend running?');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  return (
    <>
      <div className="logo-card">
        <div className="logo-row">
          <div className="logo-icon">⚡</div>
          <div>
            <div className="logo-name">Policy Helper</div>
            <div className="logo-tag">AI · RAG · Vector Search</div>
          </div>
        </div>
        <div className="logo-status">
          <div className="status-dot" />
          <div className="status-text">backend online · qdrant ready</div>
          <div className="status-model">gpt-4o-mini</div>
        </div>
      </div>

      <div className="section-label">Admin Controls</div>

      <div className="admin-card">
        <div className="admin-buttons">
          <button className="btn btn-primary" onClick={ingest} disabled={busy}>
            {busy ? 'Indexing...' : '⬆ Ingest docs'}
          </button>
          <button className="btn btn-secondary" onClick={refresh}>↺</button>
        </div>

        {ingestMsg && <div className="banner banner-success">{ingestMsg}</div>}
        {error && <div className="banner banner-error">{error}</div>}

        {metrics && (
          <div className="metric-grid">
            {[
              ['docs indexed', metrics.total_docs],
              ['chunks', metrics.total_chunks],
              ['retrieval', `${metrics.avg_retrieval_latency_ms} ms`],
              ['generation', `${metrics.avg_generation_latency_ms} ms`],
              ['embedding', metrics.embedding_model],
              ['llm', metrics.llm_model],
            ].map(([label, value]) => (
              <div key={label as string} className="metric-item">
                <div className="metric-label">{label}</div>
                <div className="metric-value">{value}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="section-label">Stack</div>

      <div className="stack-card">
        {[
          ['#5b6ef5', 'vector store', 'qdrant'],
          ['#6bcf6b', 'embeddings',   'local-384'],
          ['#f9c74f', 'llm provider', 'openrouter'],
          ['#f38ba8', 'mode',         metrics?.llm_model?.includes('stub') ? 'stub' : 'live'],
        ].map(([color, key, val]) => (
          <div key={key as string} className="stack-row">
            <div className="stack-dot" style={{ background: color as string }} />
            <div className="stack-key">{key}</div>
            <div className="stack-val">{val}</div>
          </div>
        ))}
      </div>
    </>
  );
}