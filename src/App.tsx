import { ConfigPage } from './components/config/ConfigPage';
import { InvitationView } from './components/invitation/InvitationView';

export default function App() {
  const path = typeof window !== 'undefined' ? window.location.pathname : '/';
  if (path === '/config' || path.startsWith('/config/')) return <ConfigPage />;
  return <InvitationView />;
}
