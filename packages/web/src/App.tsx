import { useState, useEffect } from 'react';
import './App.css';

interface ExchangeRate {
  id: number;
  currency: string;
  rate: number;
  updatedAt: string;
}

interface CrawlLog {
  id: number;
  source: string;
  status: string;
  message?: string;
  createdAt: string;
}

function App() {
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [logs, setLogs] = useState<CrawlLog[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [ratesRes, logsRes] = await Promise.all([fetch('/api/rates'), fetch('/api/logs')]);
        if (ratesRes.ok) setRates(await ratesRes.json());
        if (logsRes.ok) setLogs(await logsRes.json());
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="container">
      <header>
        <h1>Web Monorepo</h1>
        <p>Exchange Rates & Crawler Dashboard</p>
      </header>

      <main>
        <section className="rates-section">
          <h2>Exchange Rates</h2>
          {loading ? (
            <p>Loading...</p>
          ) : rates.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Currency</th>
                  <th>Rate</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {rates.map((rate) => (
                  <tr key={rate.id}>
                    <td>{rate.currency}</td>
                    <td>{rate.rate.toFixed(2)}</td>
                    <td>{new Date(rate.updatedAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No exchange rates available</p>
          )}
        </section>

        <section className="logs-section">
          <h2>Recent Crawl Logs</h2>
          {loading ? (
            <p>Loading...</p>
          ) : logs.length > 0 ? (
            <div className="logs">
              {logs.map((log) => (
                <div key={log.id} className={`log-entry log-${log.status.toLowerCase()}`}>
                  <div className="log-header">
                    <span className="source">{log.source}</span>
                    <span className="status">{log.status}</span>
                    <span className="time">{new Date(log.createdAt).toLocaleString()}</span>
                  </div>
                  {log.message && <p className="message">{log.message}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p>No crawl logs available</p>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
