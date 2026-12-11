import { useState } from 'react';

const SETTINGS_KEY = 'schedule_partner_settings_v2';
const PASSWORD_KEY = 'schedule_partner_private_pwd';

// 20 Color Combinations: 10 Light + 10 Dark
const COLOR_THEMES = [
  // 10 Light
  { id: 'light-office', name: '1. Light Office Blue', mode: 'light', bg: '#f1f5f9', card: '#ffffff', text: '#1e293b', accent: '#2563eb' },
  { id: 'light-sky', name: '2. Sky Breeze', mode: 'light', bg: '#eff6ff', card: '#ffffff', text: '#0f172a', accent: '#0284c7' },
  { id: 'light-indigo', name: '3. Crisp Indigo', mode: 'light', bg: '#eef2ff', card: '#ffffff', text: '#1e1b4b', accent: '#4f46e5' },
  { id: 'light-teal', name: '4. Mint Teal', mode: 'light', bg: '#f0fdfa', card: '#ffffff', text: '#134e4a', accent: '#0d9488' },
  { id: 'light-emerald', name: '5. Fresh Emerald', mode: 'light', bg: '#ecfdf5', card: '#ffffff', text: '#064e3b', accent: '#059669' },
  { id: 'light-slate', name: '6. Corporate Slate', mode: 'light', bg: '#f8fafc', card: '#ffffff', text: '#334155', accent: '#475569' },
  { id: 'light-amber', name: '7. Warm Ivory', mode: 'light', bg: '#fffbeb', card: '#ffffff', text: '#451a03', accent: '#d97706' },
  { id: 'light-rose', name: '8. Soft Rose', mode: 'light', bg: '#fff1f2', card: '#ffffff', text: '#4c0519', accent: '#e11d48' },
  { id: 'light-violet', name: '9. Lavender Mist', mode: 'light', bg: '#f5f3ff', card: '#ffffff', text: '#2e1065', accent: '#7c3aed' },
  { id: 'light-cyan', name: '10. Arctic Cyan', mode: 'light', bg: '#ecfeff', card: '#ffffff', text: '#164e63', accent: '#0891b2' },
  // 10 Dark
  { id: 'dark-midnight', name: '11. Midnight Blue', mode: 'dark', bg: '#0f172a', card: '#1e293b', text: '#f8fafc', accent: '#3b82f6' },
  { id: 'dark-obsidian', name: '12. Obsidian Slate', mode: 'dark', bg: '#09090b', card: '#18181b', text: '#fafafa', accent: '#6366f1' },
  { id: 'dark-charcoal', name: '13. Charcoal Teal', mode: 'dark', bg: '#111827', card: '#1f2937', text: '#f9fafb', accent: '#14b8a6' },
  { id: 'dark-navy', name: '14. Deep Navy', mode: 'dark', bg: '#0a192f', card: '#112240', text: '#e6f1ff', accent: '#64ffda' },
  { id: 'dark-emerald', name: '15. Forest Night', mode: 'dark', bg: '#022c22', card: '#064e3b', text: '#ecfdf5', accent: '#34d399' },
  { id: 'dark-plum', name: '16. Dark Plum', mode: 'dark', bg: '#1e1b4b', card: '#312e81', text: '#eef2ff', accent: '#a78bfa' },
  { id: 'dark-graphite', name: '17. Graphite Pro', mode: 'dark', bg: '#171717', card: '#262626', text: '#f5f5f5', accent: '#f59e0b' },
  { id: 'dark-crimson', name: '18. Dark Crimson', mode: 'dark', bg: '#1f1215', card: '#331a20', text: '#fff1f2', accent: '#fb7185' },
  { id: 'dark-ocean', name: '19. Abyssal Ocean', mode: 'dark', bg: '#082f49', card: '#0c4a6e', text: '#f0f9ff', accent: '#38bdf8' },
  { id: 'dark-carbon', name: '20. Carbon Cyber', mode: 'dark', bg: '#0b0f19', card: '#161b26', text: '#e2e8f0', accent: '#22d3ee' },
];

// 30 Font Options
const FONTS = [
  { id: 'f1', label: '1. Segoe UI (System)', family: "'Segoe UI', sans-serif" },
  { id: 'f2', label: '2. Arial', family: 'Arial, sans-serif' },
  { id: 'f3', label: '3. Helvetica', family: "'Helvetica Neue', Helvetica, sans-serif" },
  { id: 'f4', label: '4. Verdana', family: 'Verdana, sans-serif' },
  { id: 'f5', label: '5. Tahoma', family: 'Tahoma, sans-serif' },
  { id: 'f6', label: '6. Trebuchet MS', family: "'Trebuchet MS', sans-serif" },
  { id: 'f7', label: '7. Calibri', family: 'Calibri, sans-serif' },
  { id: 'f8', label: '8. Cambria', family: 'Cambria, serif' },
  { id: 'f9', label: '9. Georgia', family: 'Georgia, serif' },
  { id: 'f10', label: '10. Times New Roman', family: "'Times New Roman', serif" },
  { id: 'f11', label: '11. Garamond', family: 'Garamond, serif' },
  { id: 'f12', label: '12. Palatino', family: "'Palatino Linotype', serif" },
  { id: 'f13', label: '13. Book Antiqua', family: "'Book Antiqua', serif" },
  { id: 'f14', label: '14. Consolas', family: 'Consolas, monospace' },
  { id: 'f15', label: '15. Courier New', family: "'Courier New', monospace" },
  { id: 'f16', label: '16. Lucida Console', family: "'Lucida Console', monospace" },
  { id: 'f17', label: '17. Lucida Sans', family: "'Lucida Sans Unicode', sans-serif" },
  { id: 'f18', label: '18. Century Gothic', family: "'Century Gothic', sans-serif" },
  { id: 'f19', label: '19. Franklin Gothic', family: "'Franklin Gothic Medium', sans-serif" },
  { id: 'f20', label: '20. Impact', family: 'Impact, sans-serif' },
  { id: 'f21', label: '21. Candara', family: 'Candara, sans-serif' },
  { id: 'f22', label: '22. Corbel', family: 'Corbel, sans-serif' },
  { id: 'f23', label: '23. Constantia', family: 'Constantia, serif' },
  { id: 'f24', label: '24. Bahnschrift', family: 'Bahnschrift, sans-serif' },
  { id: 'f25', label: '25. Sitka Text', family: "'Sitka Text', serif" },
  { id: 'f26', label: '26. Cascadia Code', family: "'Cascadia Code', monospace" },
  { id: 'f27', label: '27. Gill Sans', family: "'Gill Sans', sans-serif" },
  { id: 'f28', label: '28. Optima', family: 'Optima, sans-serif' },
  { id: 'f29', label: '29. Rockwell', family: 'Rockwell, serif' },
  { id: 'f30', label: '30. System UI', family: 'system-ui, sans-serif' },
];

const RINGTONES = [
  { id: 'chime', label: 'Office Chime', freq: 587.33 },
  { id: 'bell', label: 'Soft Bell', freq: 783.99 },
  { id: 'ping', label: 'Digital Ping', freq: 880 },
  { id: 'pulse', label: 'Gentle Pulse', freq: 440 },
];

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return {
    themeId: 'light-office',
    fontId: 'f1',
    tone: 'chime',
    vibrate: true,
  };
}

function playTonePreview(freq) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch (_) {}
}

export default function Settings() {
  const [activeTab, setActiveTab] = useState('appearance');
  const [settings, setSettings] = useState(loadSettings);

  // Privacy sub-screen: 'menu' | 'change' | 'forgot'
  const [privacyView, setPrivacyView] = useState('menu');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [privacyError, setPrivacyError] = useState('');
  const [privacySuccess, setPrivacySuccess] = useState('');

  // Forgot password email verification state
  const [email, setEmail] = useState('');
  const [sentCode, setSentCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [codeVerified, setCodeVerified] = useState(false);

  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);
  const passwordValid = hasUpper && hasLower && hasSpecial;

  const updateSetting = (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));

    if (patch.themeId) {
      const t = COLOR_THEMES.find((item) => item.id === patch.themeId);
      if (t) {
        document.documentElement.style.setProperty('--bg-page', t.bg);
        document.documentElement.style.setProperty('--bg-card', t.card);
        document.documentElement.style.setProperty('--text-main', t.text);
        document.documentElement.style.setProperty('--blue-primary', t.accent);
      }
    }
    if (patch.fontId) {
      const f = FONTS.find((item) => item.id === patch.fontId);
      if (f) document.body.style.fontFamily = f.family;
    }
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPrivacyError('');
    setPrivacySuccess('');
    const stored = localStorage.getItem(PASSWORD_KEY) || 'Mekala@123';
    if (oldPassword !== stored) {
      setPrivacyError('Old password is incorrect. Use "Forgot Password?" below to verify via email.');
      return;
    }
    if (!passwordValid) {
      setPrivacyError('New password must meet all 3 requirements.');
      return;
    }
    localStorage.setItem(PASSWORD_KEY, newPassword);
    setPrivacySuccess('Password changed successfully!');
    setOldPassword('');
    setNewPassword('');
  };

  const handleSendCode = () => {
    setPrivacyError('');
    setPrivacySuccess('');
    if (!email.trim() || !email.includes('@')) {
      setPrivacyError('Enter a valid email address.');
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setSentCode(code);
    setCodeVerified(false);
    setPrivacySuccess(`Verification code sent to ${email}: ${code} (simulated email)`);
  };

  const handleVerifyCode = () => {
    setPrivacyError('');
    if (enteredCode.trim() === sentCode && sentCode !== '') {
      setCodeVerified(true);
      setPrivacySuccess('Email verified! You can now set a new password.');
    } else {
      setPrivacyError('Verification code does not match.');
    }
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (!codeVerified || !passwordValid) return;
    localStorage.setItem(PASSWORD_KEY, newPassword);
    setPrivacySuccess('Password reset successfully!');
    setNewPassword('');
    setSentCode('');
    setEnteredCode('');
    setCodeVerified(false);
  };

  const lightThemes = COLOR_THEMES.filter((t) => t.mode === 'light');
  const darkThemes = COLOR_THEMES.filter((t) => t.mode === 'dark');

  return (
    <section className="page-view active" aria-labelledby="settings-title">
      <div className="page-header">
        <div>
          <h2 id="settings-title">Settings</h2>
          <p className="muted">Customize appearance (20 themes, 30 fonts), notification tone, and privacy.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 18, alignItems: 'start' }}>
        <aside className="card" style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <button
            type="button"
            className={`btn ${activeTab === 'appearance' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => setActiveTab('appearance')}
          >
            1. Appearance
          </button>
          <button
            type="button"
            className={`btn ${activeTab === 'tone' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => setActiveTab('tone')}
          >
            2. Notification Tone
          </button>
          <button
            type="button"
            className={`btn ${activeTab === 'privacy' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => {
              setActiveTab('privacy');
              setPrivacyView('menu');
              setPrivacyError('');
              setPrivacySuccess('');
            }}
          >
            3. Privacy
          </button>
        </aside>

        <div className="card">
          {activeTab === 'appearance' && (
            <div className="auth-form">
              <h3>Appearance (20 Color Themes &amp; 30 Fonts)</h3>

              <div className="form-group">
                <label>Light Themes (10)</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {lightThemes.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`btn btn-sm ${settings.themeId === t.id ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => updateSetting({ themeId: t.id })}
                    >
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          background: t.accent,
                          display: 'inline-block',
                        }}
                      />
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Dark Themes (10)</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {darkThemes.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`btn btn-sm ${settings.themeId === t.id ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => updateSetting({ themeId: t.id })}
                    >
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          background: t.bg,
                          border: `2px solid ${t.accent}`,
                          display: 'inline-block',
                        }}
                      />
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="setting-font">Font Family (30 Types)</label>
                <select
                  id="setting-font"
                  value={settings.fontId}
                  onChange={(e) => updateSetting({ fontId: e.target.value })}
                >
                  {FONTS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {activeTab === 'tone' && (
            <div className="auth-form">
              <h3>Notification Tone</h3>
              <div className="form-group">
                <label htmlFor="setting-tone">Ringtone</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  <select
                    id="setting-tone"
                    style={{ flex: 1 }}
                    value={settings.tone}
                    onChange={(e) => updateSetting({ tone: e.target.value })}
                  >
                    {RINGTONES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      const found = RINGTONES.find((r) => r.id === settings.tone) || RINGTONES[0];
                      playTonePreview(found.freq);
                      if (settings.vibrate && navigator.vibrate) navigator.vibrate(150);
                    }}
                  >
                    ▶ Preview
                  </button>
                </div>
              </div>

              <div className="permission-item">
                <div>
                  <strong>Vibrate on Notification</strong>
                  <p className="muted small">Vibrate device when a reminder or deadline alert arrives.</p>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={settings.vibrate}
                    onChange={(e) => updateSetting({ vibrate: e.target.checked })}
                  />
                  <span className="slider" />
                </label>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && privacyView === 'menu' && (
            <div className="auth-form">
              <h3>Privacy &amp; Security</h3>
              <p className="muted small">Default prototype password: <code>Mekala@123</code></p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setPrivacyView('change');
                    setPrivacyError('');
                    setPrivacySuccess('');
                  }}
                >
                  Change Password
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setPrivacyView('forgot');
                    setPrivacyError('');
                    setPrivacySuccess('');
                  }}
                >
                  Forgot Password?
                </button>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && privacyView === 'change' && (
            <form className="auth-form" onSubmit={handleChangePassword}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>Change Password</h3>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPrivacyView('menu')}>
                  ← Back
                </button>
              </div>

              <div className="form-group">
                <label htmlFor="old-pwd">Old Password</label>
                <input
                  id="old-pwd"
                  type="password"
                  placeholder="Enter old password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="new-pwd">New Password</label>
                <input
                  id="new-pwd"
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="emotional-box">
                <strong>Password Requirements:</strong>
                <ul style={{ marginTop: 8, paddingLeft: 18, fontSize: '0.88rem' }}>
                  <li className={hasUpper ? 'text-green' : 'muted'}>
                    {hasUpper ? '✅' : '○'} At least 1 uppercase letter (A–Z)
                  </li>
                  <li className={hasLower ? 'text-green' : 'muted'}>
                    {hasLower ? '✅' : '○'} At least 1 lowercase letter (a–z)
                  </li>
                  <li className={hasSpecial ? 'text-green' : 'muted'}>
                    {hasSpecial ? '✅' : '○'} At least 1 special character (!@#$%^&amp;*)
                  </li>
                </ul>
              </div>

              {privacyError && <p className="field-error">{privacyError}</p>}
              {privacySuccess && <p className="text-green small" style={{ fontWeight: 600 }}>{privacySuccess}</p>}

              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary" disabled={!passwordValid}>
                  Update Password
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setPrivacyView('forgot');
                    setPrivacyError('');
                    setPrivacySuccess('');
                  }}
                >
                  Forgot Password?
                </button>
              </div>
            </form>
          )}

          {activeTab === 'privacy' && privacyView === 'forgot' && (
            <div className="auth-form">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>Forgot Password — Email Verification</h3>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPrivacyView('menu')}>
                  ← Back
                </button>
              </div>

              <div className="form-group">
                <label htmlFor="reset-email">Registered Email</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    id="reset-email"
                    type="email"
                    style={{ flex: 1 }}
                    placeholder="mekala@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <button type="button" className="btn btn-outline" onClick={handleSendCode}>
                    Send Code
                  </button>
                </div>
              </div>

              {sentCode && !codeVerified && (
                <div className="form-group">
                  <label htmlFor="verify-code">Enter Verification Code</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      id="verify-code"
                      type="text"
                      style={{ flex: 1 }}
                      placeholder="6-digit code"
                      value={enteredCode}
                      onChange={(e) => setEnteredCode(e.target.value)}
                    />
                    <button type="button" className="btn btn-primary" onClick={handleVerifyCode}>
                      Verify Code
                    </button>
                  </div>
                </div>
              )}

              {codeVerified && (
                <form className="auth-form" onSubmit={handleResetPassword}>
                  <div className="form-group">
                    <label htmlFor="reset-new-pwd">Create New Password</label>
                    <input
                      id="reset-new-pwd"
                      type="password"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="emotional-box">
                    <strong>Password Requirements:</strong>
                    <ul style={{ marginTop: 8, paddingLeft: 18, fontSize: '0.88rem' }}>
                      <li className={hasUpper ? 'text-green' : 'muted'}>
                        {hasUpper ? '✅' : '○'} At least 1 uppercase letter (A–Z)
                      </li>
                      <li className={hasLower ? 'text-green' : 'muted'}>
                        {hasLower ? '✅' : '○'} At least 1 lowercase letter (a–z)
                      </li>
                      <li className={hasSpecial ? 'text-green' : 'muted'}>
                        {hasSpecial ? '✅' : '○'} At least 1 special character (!@#$%^&amp;*)
                      </li>
                    </ul>
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={!passwordValid}>
                    Save New Password
                  </button>
                </form>
              )}

              {privacyError && <p className="field-error">{privacyError}</p>}
              {privacySuccess && <p className="text-green small" style={{ fontWeight: 600 }}>{privacySuccess}</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
