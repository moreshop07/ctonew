import { useState, useEffect } from 'react';
import './App.css';

interface Product {
  id: number;
  name: string;
  grams: number;
  krwPrice: number;
}

interface ExchangeRate {
  currency: string;
  rate: number;
}

interface CalculationResult {
  totalGrams: number;
  krwCost: number;
  shipping: number;
  averageCostTwd: number;
  finalTwd: number;
  exchangeRates: {
    krw: number;
    cny: number;
  };
}

interface ProductQuantity {
  product: Product;
  quantity: number;
}

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<ProductQuantity[]>([]);
  const [krwRate, setKrwRate] = useState<number>(0);
  const [cnyRate, setCnyRate] = useState<number>(0);
  const [calculationResult, setCalculationResult] = useState<CalculationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);

  // Fetch exchange rates on mount
  useEffect(() => {
    fetchExchangeRates();
  }, []);

  const fetchExchangeRates = async () => {
    try {
      const res = await fetch('/api/rates');
      if (res.ok) {
        const rates: ExchangeRate[] = await res.json();
        const krw = rates.find((r) => r.currency === 'KRW');
        const cny = rates.find((r) => r.currency === 'CNY');
        if (krw) setKrwRate(krw.rate);
        if (cny) setCnyRate(cny.rate);
      }
    } catch (error) {
      console.error('Failed to fetch exchange rates:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      const res = await fetch(`/products?query=${encodeURIComponent(searchQuery)}`);
      if (res.ok) {
        const products: Product[] = await res.json();
        setSearchResults(products);
      } else {
        console.error('Failed to search products');
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const addProduct = (product: Product) => {
    // Check if product already exists in selected products
    const exists = selectedProducts.find((sp) => sp.product.id === product.id);
    if (!exists) {
      setSelectedProducts([...selectedProducts, { product, quantity: 1 }]);
    }
    // Clear search
    setSearchQuery('');
    setSearchResults([]);
  };

  const updateQuantity = (productId: number, quantity: number) => {
    setSelectedProducts(
      selectedProducts.map((sp) =>
        sp.product.id === productId ? { ...sp, quantity: Math.max(0, quantity) } : sp
      )
    );
  };

  const removeProduct = (productId: number) => {
    setSelectedProducts(selectedProducts.filter((sp) => sp.product.id !== productId));
  };

  const handleCalculate = async () => {
    if (selectedProducts.length === 0) return;

    setLoading(true);
    try {
      const productIds = selectedProducts.map((sp) => sp.product.id);
      const quantities = selectedProducts.map((sp) => sp.quantity);

      const res = await fetch('/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productIds, quantities }),
      });

      if (res.ok) {
        const result: CalculationResult = await res.json();
        setCalculationResult(result);
      } else {
        console.error('Failed to calculate');
      }
    } catch (error) {
      console.error('Calculate error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRates = async () => {
    if (krwRate <= 0 || cnyRate <= 0) {
      alert('Please enter valid exchange rates');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/exchange-rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ krw: krwRate, cny: cnyRate }),
      });

      if (res.ok) {
        alert('Exchange rates updated successfully!');
        // Recalculate if we have selected products
        if (selectedProducts.length > 0) {
          handleCalculate();
        }
      } else {
        alert('Failed to update exchange rates');
      }
    } catch (error) {
      console.error('Update rates error:', error);
      alert('Failed to update exchange rates');
    } finally {
      setLoading(false);
    }
  };

  const totalUnits = selectedProducts.reduce((sum, sp) => sum + sp.quantity, 0);
  const perUnitCost =
    calculationResult && totalUnits > 0 ? calculationResult.finalTwd / totalUnits : 0;

  return (
    <div className="container">
      <header>
        <h1>Cost Dashboard</h1>
        <p>Search products, calculate costs, and manage exchange rates</p>
      </header>

      <main>
        {/* Search Section */}
        <section className="search-section">
          <h2>Search Products</h2>
          <div className="search-bar">
            <input
              type="text"
              placeholder="Enter product name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button onClick={handleSearch} disabled={searching}>
              {searching ? 'Searching...' : 'Search'}
            </button>
          </div>
          {searchResults.length > 0 && (
            <div className="search-results">
              {searchResults.map((product) => (
                <div
                  key={product.id}
                  className="search-result-item"
                  onClick={() => addProduct(product)}
                >
                  <div className="product-info">
                    <strong>{product.name}</strong>
                    <span className="product-meta">ID: {product.id}</span>
                  </div>
                  <div className="product-details">
                    <span>{product.grams}g</span>
                    <span>₩{product.krwPrice.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Exchange Rate Editor */}
        <section className="rates-section">
          <h2>Exchange Rates</h2>
          <div className="rate-editor">
            <div className="rate-input-group">
              <label>
                KRW/TWD:
                <input
                  type="number"
                  step="0.000001"
                  value={krwRate}
                  onChange={(e) => setKrwRate(parseFloat(e.target.value) || 0)}
                />
              </label>
              <label>
                CNY/TWD:
                <input
                  type="number"
                  step="0.000001"
                  value={cnyRate}
                  onChange={(e) => setCnyRate(parseFloat(e.target.value) || 0)}
                />
              </label>
            </div>
            <button onClick={handleUpdateRates} disabled={loading}>
              Update Rates
            </button>
          </div>
        </section>

        {/* Selected Products */}
        {selectedProducts.length > 0 && (
          <section className="selected-products-section">
            <h2>Selected Products</h2>
            <div className="selected-products">
              {selectedProducts.map((sp) => (
                <div key={sp.product.id} className="selected-product-item">
                  <div className="product-info">
                    <strong>{sp.product.name}</strong>
                    <span className="product-meta">
                      {sp.product.grams}g • ₩{sp.product.krwPrice.toLocaleString()}
                    </span>
                  </div>
                  <div className="quantity-controls">
                    <input
                      type="number"
                      min="0"
                      value={sp.quantity}
                      onChange={(e) => updateQuantity(sp.product.id, parseInt(e.target.value) || 0)}
                    />
                    <button onClick={() => removeProduct(sp.product.id)} className="remove-btn">
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={handleCalculate} disabled={loading} className="calculate-btn">
              {loading ? 'Calculating...' : 'Calculate Total Cost'}
            </button>
          </section>
        )}

        {/* Results */}
        {calculationResult && (
          <section className="results-section">
            <h2>Cost Calculation Results</h2>
            <div className="results-table">
              <table className="table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Value</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Total Weight</td>
                    <td>
                      {calculationResult.totalGrams.toLocaleString()}g (
                      {(calculationResult.totalGrams / 1000).toFixed(2)}kg)
                    </td>
                  </tr>
                  <tr>
                    <td>KRW Cost (Products)</td>
                    <td>₩{calculationResult.krwCost.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td>Shipping Cost (KRW)</td>
                    <td>₩{calculationResult.shipping.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td>Average Cost (TWD)</td>
                    <td>NT${calculationResult.averageCostTwd.toFixed(2)}</td>
                  </tr>
                  <tr className="highlight">
                    <td>
                      <strong>Total (TWD)</strong>
                    </td>
                    <td>
                      <strong>NT${calculationResult.finalTwd.toFixed(2)}</strong>
                    </td>
                  </tr>
                  <tr className="highlight">
                    <td>
                      <strong>Per-Unit Cost (TWD)</strong>
                    </td>
                    <td>
                      <strong>NT${perUnitCost.toFixed(2)} / unit</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div className="rate-info">
                <small>
                  Current rates: KRW/TWD = {calculationResult.exchangeRates.krw.toFixed(6)} |
                  CNY/TWD = {calculationResult.exchangeRates.cny.toFixed(6)}
                </small>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
