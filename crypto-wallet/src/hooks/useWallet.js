import { useState, useEffect, useCallback } from 'react';
import { BrowserProvider } from 'ethers';

const MAINNET_CHAIN_ID = '0x1';

export function useWallet() {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setError('MetaMask is not installed. Please install MetaMask.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const browserProvider = new BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send('eth_requestAccounts', []);
      const network = await browserProvider.getNetwork();
      const signer = await browserProvider.getSigner();
      const balance = await signer.provider.getBalance(accounts[0]);

      setProvider(browserProvider);
      setSigner(signer);
      setAccount(accounts[0]);
      setBalance(balance);
      setChainId('0x' + network.chainId.toString(16));
    } catch (err) {
      setError(err.message || 'Failed to connect');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAccount(null);
    setBalance(null);
    setProvider(null);
    setSigner(null);
    setChainId(null);
    setTransactions([]);
    setError(null);
  }, []);

  const refreshBalance = useCallback(async () => {
    if (account && provider) {
      try {
        const bal = await provider.getBalance(account);
        setBalance(bal);
      } catch (err) {
        console.error('Failed to refresh balance:', err);
      }
    }
  }, [account, provider]);

  const sendEth = useCallback(async (to, amountInEth) => {
    if (!signer) return null;

    setIsLoading(true);
    setError(null);

    try {
      const tx = await signer.sendTransaction({
        to,
        value: BigInt(Math.floor(parseFloat(amountInEth) * 1e18)),
      });

      const receipt = await tx.wait();

      setTransactions((prev) => [
        {
          hash: receipt.hash,
          to,
          value: amountInEth,
          timestamp: Date.now(),
          type: 'sent',
        },
        ...prev,
      ]);

      await refreshBalance();
      return receipt;
    } catch (err) {
      setError(err.message || 'Transaction failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [signer, refreshBalance]);

  const fetchTransactionHistory = useCallback(async () => {
    if (!account) return;

    try {
      const res = await fetch(
        `https://api.etherscan.io/api?module=account&action=txlist&address=${account}&startblock=0&endblock=99999999&page=1&offset=10&sort=desc`
      );
      const data = await res.json();

      if (data.status === '1' && data.result?.length) {
        const formatted = data.result.slice(0, 15).map((tx) => ({
          hash: tx.hash,
          to: tx.to,
          from: tx.from,
          value: (Number(tx.value) / 1e18).toFixed(4),
          timestamp: parseInt(tx.timeStamp, 10) * 1000,
          type: tx.from?.toLowerCase() === account.toLowerCase() ? 'sent' : 'received',
        }));
        setTransactions((prev) => {
          const byHash = new Map(prev.map((t) => [t.hash, t]));
          formatted.forEach((t) => byHash.set(t.hash, t));
          return Array.from(byHash.values()).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        });
      }
    } catch (err) {
      console.error('Failed to fetch tx history:', err);
    }
  }, [account]);

  useEffect(() => {
    if (account && provider) {
      refreshBalance();
    }
  }, [account, provider, refreshBalance]);

  useEffect(() => {
    if (account) {
      fetchTransactionHistory();
    }
  }, [account, fetchTransactionHistory]);

  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) disconnect();
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum?.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum?.removeListener('chainChanged', handleChainChanged);
    };
  }, [disconnect]);

  const balanceFormatted = balance
    ? parseFloat((Number(balance) / 1e18).toFixed(6))
    : null;

  return {
    account,
    balance: balanceFormatted,
    balanceWei: balance,
    chainId,
    transactions,
    isLoading,
    error,
    connect,
    disconnect,
    sendEth,
    refreshBalance,
    fetchTransactionHistory,
  };
}
