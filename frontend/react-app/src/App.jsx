import { useEffect, useState } from 'react';
import Logo from './components/Logo';
import PermissionsModal from './components/PermissionsModal';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import Feedback from './pages/Feedback';
import Pending from './pages/Pending';
import Settings from './pages/Settings';
import StatusListPage from './pages/StatusListPage';
import Targets from './pages/Targets';
import Tracking from './pages/Tracking';
import { AppProvider, useApp } from './store/AppStore';
import { ToastProvider } from './store/ToastStore';

function SplashScreen() {
  return (
    <section className="screen active splash-screen" aria-label="Loading Schedule Partner">
      <div className="splash-card">
        <div className="brand-logo large">
          <Logo variant="large" />
        </div>
        <h1>Schedule Partner</h1>
        <p className="splash-subtitle">Plan. Track. Achieve with Confidence.</p>
        <div className="splash-loader" role="presentation">
          <span />
        </div>
      </div>
    </section>
  );
}

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('mekala@example.com');
  const [password, setPassword] = useState('Mekala@123');
  const [loginError, setLoginError] = useState('');

  return (
    <section className="screen active auth-screen" aria-labelledby="login-title">
      <div className="auth-card">
        <div className="auth-header">
          <Logo />
          <div>
            <h2 id="login-title">Schedule Partner</h2>
            <p className="muted">Office &amp; Personal Productivity Suite</p>
          </div>
        </div>

        <form
          className="auth-form"
          onSubmit={(event) => {
            event.preventDefault();
            setLoginError('');
            if (!email.trim() || !email.includes('@')) {
              setLoginError('Please enter a valid email address.');
              return;
            }
            const storedPwd = localStorage.getItem('schedule_partner_private_pwd') || 'Mekala@123';
            if (password !== storedPwd) {
              setLoginError('Incorrect password. Default is Mekala@123 (or your updated password).');
              return;
            }
            onLogin(email.trim());
          }}
        >
          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="Enter your email (e.g., mekala@example.com)"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          {loginError && <p className="field-error" role="alert">{loginError}</p>}
          <button type="submit" className="btn btn-primary btn-full">
            Sign In with Email
          </button>
        </form>
      </div>
    </section>
  );
}

function Workspace({ onLogout }) {
  const { state, savePermissions } = useApp();
  const [view, setView] = useState('dashboard');
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view]);

  return (
    <div className="app-shell">
      <Topbar
        view={view}
        onNavigate={setView}
        onOpenPrefs={() => setPreferencesOpen(true)}
        onLogout={onLogout}
      />

      <main className="main-content" id="main-content">
        {view === 'dashboard' && <Dashboard onNavigate={setView} />}
        {view === 'events' && <Events />}
        {view === 'targets' && <Targets />}
        {view === 'complete' && <StatusListPage mode="complete" />}
        {view === 'incomplete' && <StatusListPage mode="incomplete" />}
        {view === 'pending' && <Pending />}
        {view === 'feedback' && <Feedback />}
        {view === 'tracking' && <Tracking />}
        {view === 'settings' && <Settings />}
      </main>

      <PermissionsModal
        open={preferencesOpen}
        mode="preferences"
        onSave={savePermissions}
        onClose={() => setPreferencesOpen(false)}
      />
    </div>
  );
}

function Root() {
  const { state, login, savePermissions, logout } = useApp();
  const [phase, setPhase] = useState('splash');
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  // Splash → login or straight into the workspace for a returning user.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPhase(state.user && state.onboarded ? 'app' : 'login');
    }, 1100);
    return () => window.clearTimeout(timer);
    // Intentionally runs once, using the state loaded from localStorage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = (username) => {
    login(username);
    if (state.onboarded) {
      setPhase('app');
    } else {
      setOnboardingOpen(true);
    }
  };

  const handleOnboardingSave = async (permissions) => {
    await savePermissions(permissions);
    setOnboardingOpen(false);
    setPhase('app');
  };

  const handleLogout = () => {
    logout();
    setOnboardingOpen(false);
    setPhase('login');
  };

  if (phase === 'splash') return <SplashScreen />;

  if (phase === 'login') {
    return (
      <>
        <LoginScreen onLogin={handleLogin} />
        <PermissionsModal
          open={onboardingOpen}
          mode="onboarding"
          onSave={handleOnboardingSave}
        />
      </>
    );
  }

  return <Workspace onLogout={handleLogout} />;
}

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <Root />
      </AppProvider>
    </ToastProvider>
  );
}
