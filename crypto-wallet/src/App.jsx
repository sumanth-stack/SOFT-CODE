import { useState } from 'react';
import { useWallet } from './hooks/useWallet';
import './App.css';

function formatAddress(addr) {
  if (!addr) return '';
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

function formatTime(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleString();
}

function App() {
  const {
    account,
    balance,
    chainId,
    transactions,
    isLoading,
    error,
    connect,
    disconnect,
    sendEth,
    refreshBalance,
    fetchTransactionHistory,
  } = useWallet();

  const [sendTo, setSendTo] = useState('');
  const [sendAmount, setSendAmount] = useState('');
  const [sendError, setSendError] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    setSendError('');

    if (!sendTo.trim() || !sendAmount || parseFloat(sendAmount) <= 0) {
      setSendError('Please enter a valid address and amount.');
      return;
    }

    if (parseFloat(sendAmount) > (balance || 0)) {
      setSendError('Insufficient balance.');
      return;
    }

    setIsSending(true);
    try {
      await sendEth(sendTo.trim(), sendAmount);
      setSendTo('');
      setSendAmount('');
    } catch {
      // error already set in useWallet
    } finally {
      setIsSending(false);
    }
  };

  const isMainnet = chainId === '0x1';

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <span className="logo-icon">Ξ</span>
          <h1>Crypto Wallet</h1>
        </div>
        <div className="header-actions">
          {account ? (
            <>
              <span className="badge network">{isMainnet ? 'Ethereum Mainnet' : `Chain ${chainId || '?'}`}</span>
              <span className="address">{formatAddress(account)}</span>
              <button className="btn btn-ghost" onClick={disconnect}>
                Disconnect
              </button>
            </>
          ) : (
            <button
              className="btn btn-primary"
              onClick={connect}
              disabled={isLoading}
            >
              {isLoading ? 'Connecting...' : 'Connect MetaMask'}
            </button>
          )}
        </div>
      </header>

      {(error || sendError) && (
        <div className="banner error">
          {error || sendError}
        </div>
      )}

      <main className="main">
        {!account ? (
          <section className="card hero">
            <div className="hero-content">
              <h2>Connect your wallet</h2>
              <p>Connect MetaMask to view your balance, send ETH, and see transaction history.</p>
              <button
                className="btn btn-primary btn-lg"
                onClick={connect}
                disabled={isLoading}
              >
                {isLoading ? 'Connecting...' : 'Connect MetaMask'}
              </button>
              {!window.ethereum && (
                <p className="hint">
                  Install <a href="https://metamask.io" target="_blank" rel="noopener noreferrer">MetaMask</a> to get started.
                </p>
              )}
            </div>
          </section>
        ) : (
          <>
            <section className="card balance-card">
              <div className="balance-row">
                <div>
                  <span className="label">Balance</span>
                  <p className="balance-value">
                    {balance !== null ? `${balance} ETH` : '—'}
                  </p>
                </div>
                <button
                  className="btn btn-icon"
                  onClick={refreshBalance}
                  disabled={isLoading}
                  title="Refresh balance"
                >
                  ↻
                </button>
              </div>
            </section>

            <section className="card send-card">
              <h3>Send ETH</h3>
              <form onSubmit={handleSend} className="send-form">
                <div className="field">
                  <label htmlFor="send-to">Recipient address</label>
                  <input
                    id="send-to"
                    type="text"
                    placeholder="0x..."
                    value={sendTo}
                    onChange={(e) => setSendTo(e.target.value)}
                    disabled={isSending}
                  />
                </div>
                <div className="field">
                  <label htmlFor="send-amount">Amount (ETH)</label>
                  <input
                    id="send-amount"
                    type="text"
                    placeholder="0.0"
                    value={sendAmount}
                    onChange={(e) => setSendAmount(e.target.value)}
                    disabled={isSending}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary btn-block"
                  disabled={isSending || isLoading}
                >
                  {isSending ? 'Sending...' : 'Send'}
                </button>
              </form>
            </section>

            <section className="card tx-card">
              <div className="tx-header">
                <h3>Transaction history</h3>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={fetchTransactionHistory}
                  disabled={isLoading}
                >
                  Refresh
                </button>
              </div>
              <div className="tx-list">
                {transactions.length === 0 ? (
                  <p className="empty">No transactions yet</p>
                ) : (
                  transactions.map((tx) => (
                    <a
                      key={tx.hash}
                      href={`https://etherscan.io/tx/${tx.hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tx-item"
                    >
                      <span className={`tx-type ${tx.type}`}>
                        {tx.type === 'sent' ? '→' : '←'}
                      </span>
                      <span className="tx-detail">
                        {tx.type === 'sent' ? 'Sent' : 'Received'}{' '}
                        <strong>{tx.value} ETH</strong>
                        {tx.to && tx.type === 'sent' && (
                          <> to {formatAddress(tx.to)}</>
                        )}
                      </span>
                      <span className="tx-time">{formatTime(tx.timestamp)}</span>
                    </a>
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <p>Powered by React & Ethers.js</p>
      </footer>
    </div>
  );
}

export default App;
