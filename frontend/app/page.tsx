import AdminPanel from '@/components/AdminPanel';
import Chat from '@/components/Chat';

export default function Home() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <AdminPanel />
      </aside>
      <main className="main">
        <Chat />
      </main>
    </div>
  );
}