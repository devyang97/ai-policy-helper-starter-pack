// const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";
const API_BASE = '';

export interface Citation {
  title: string;
  section: string | null;
}

export interface Chunk {
  title: string;
  section: string | null;
  text: string;
}

export interface AskResponse {
  query: string;
  answer: string;
  citations: Citation[];
  chunks: Chunk[];
  metrics: Record<string, number>;
}

export interface MetricsResponse {
  total_docs: number;
  total_chunks: number;
  avg_retrieval_latency_ms: number;
  avg_generation_latency_ms: number;
  embedding_model: string;
  llm_model: string;
}

export async function askQuestion(query: string, k = 4): Promise<AskResponse> {
  const res = await fetch(`${API_BASE}/api/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, k }),
  });
  if (!res.ok) throw new Error(`Ask failed: ${res.statusText}`);
  return res.json();
}

export async function ingestDocs(): Promise<{ indexed_docs: number; indexed_chunks: number }> {
  const res = await fetch(`${API_BASE}/api/ingest`, { method: "POST" });
  if (!res.ok) throw new Error(`Ingest failed: ${res.statusText}`);
  const data = await res.json();
  console.log('ingest response:', data);
  return data;
}

export async function getMetrics(): Promise<MetricsResponse> {
  const res = await fetch(`${API_BASE}/api/metrics`);
  if (!res.ok) throw new Error(`Metrics failed: ${res.statusText}`);
  const data = await res.json();
  console.log('metrics response:', data);
  return data;
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    return res.ok;
  } catch {
    return false;
  }
}