import React, { useState, useEffect } from 'react';
import { getConfig, placeCrashBet, healthCheck } from './api';
import './App.css';

function App() {
  const [config, setConfig] = useState(null);
  const [status, setStatus] = useState('Loading...');
  const [clientSeed, setClientSeed] = useState('test-seed');
  const [nonce, setNonce] = useState(1);
  const [wager, setWager] = useState(10);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    healthCheck().then(() => setStatus('🟢 Online')).catch(() => setStatus('🔴 Offline'));
    getConfig().then(res => setConfig(res.data)).catch(() => {});
  }, []);

  const handleBet = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await placeCrashBet({ clientSeed, nonce: Number(nonce), wager: Number(wager) });
      setResult(res.data);
    } catch (err) {
      setResult({ error: err.response?.data?.message || 'Bet failed' });
    }
    setLoading(false);
    setNonce(n => n + 1);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🎰 Casino</h1>
        <span className="status">{status}</span>
      </header>

      <div className="lobby">
        <div className="card config">
          <h3>📊 Game Config</h3>
          {config ? (
            <>
              <p>RTP: <strong>{(config.rtp * 100)}%</strong></p>
              <p>House Edge: <strong>{(config.houseEdge * 100)}%</strong></p>
              <p>Deposit Methods: <strong>{config.depositMethods.join(', ')}</strong></p>
            </>
          ) : <p>Loading...</p>}
        </div>

        <div className="card bet-form">
          <h3>⚡ Crash Bet</h3>
          <form onSubmit={handleBet}>
            <label>Client Seed</label>
            <input value={clientSeed} onChange={e => setClientSeed(e.target.value)} />

            <label>Nonce</label>
            <input type="number" value={nonce} onChange={e => setNonce(e.target.value)} />

            <label>Wager (USD)</label>
            <input type="number" value={wager} onChange={e => setWager(e.target.value)} />

            <button type="submit" disabled={loading}>
              {loading ? 'Placing...' : '🚀 Place Bet'}
            </button>
          </form>
        </div>

        {result && (
          <div className="card result">
            <h3>📈 Result</h3>
            {result.error ? (
              <p className="error">❌ {result.error}</p>
            ) : (
              <>
                <p>Crash Point: <strong>{result.crashPoint}x</strong></p>
                <p>Server Seed Hash: <code>{result.serverSeedHash?.slice(0, 20)}...</code></p>
                <p>Wager: <strong>${result.wager}</strong></p>
                <p className="fair">
                  🔐 Provably fair – hash pre‑published, seed revealed after round.
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
