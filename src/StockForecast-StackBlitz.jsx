import React, { useState, useEffect } from ‘react’;
import { getCurrentIngress, calculateConfluenceScore, getNextLunarEvent, getPlanetaryPositions } from ‘./AstroCalculator’;
import ‘./StockForecast.css’;

const StockForecast = () => {
const [isAdminMode, setIsAdminMode] = useState(false);
const [currentIngress, setCurrentIngress] = useState(getCurrentIngress());
const [confluenceScore, setConfluenceScore] = useState(calculateConfluenceScore());
const [lunarEvent, setLunarEvent] = useState(getNextLunarEvent());

const [sentinelGroups] = useState({
Equity: [
{ ticker: ‘SPY’, name: ‘S&P 500’, current: 478.23, prevHigh: 479.15, prevLow: 476.82, change: 2.34, changePercent: 0.49 },
{ ticker: ‘QQQ’, name: ‘Nasdaq 100’, current: 412.50, prevHigh: 414.20, prevLow: 410.15, change: 1.85, changePercent: 0.45 }
],
Crypto: [
{ ticker: ‘BTCUSD’, name: ‘Bitcoin’, current: 43250, prevHigh: 43890, prevLow: 42780, change: -320, changePercent: -0.73 }
]
});

const [selectedSentinels, setSelectedSentinels] = useState(() => {
const all = [];
Object.values(sentinelGroups).forEach(group => all.push(…group));
return all;
});

const [deselectedSentinels, setDeselectedSentinels] = useState([]);
const currentSentinel = selectedSentinels[0];

const [featuredTickers, setFeaturedTickers] = useState([
{ ticker: ‘NVDA’, current: 495.20, lowTarget: 480, highTarget: 520, days: 30 },
{ ticker: ‘TSLA’, current: 242.80, lowTarget: 235, highTarget: 265, days: 45 },
{ ticker: ‘AAPL’, current: 196.45, lowTarget: 190, highTarget: 210, days: 30 }
]);

const [ingressCarouselPage, setIngressCarouselPage] = useState(0);
const [showOverlay, setShowOverlay] = useState(false);
const [showPlanetaryMap, setShowPlanetaryMap] = useState(false);
const [searchTicker, setSearchTicker] = useState(’’);

useEffect(() => {
const interval = setInterval(() => {
setCurrentIngress(getCurrentIngress());
setConfluenceScore(calculateConfluenceScore());
setLunarEvent(getNextLunarEvent());
}, 3600000);
return () => clearInterval(interval);
}, []);

const formatPrice = (price, ticker) => {
if (!ticker) return `$${price?.toFixed(2) || '0.00'}`;
if (ticker.includes(‘BTC’) || ticker.includes(‘ETH’)) return `$${price.toLocaleString()}`;
return `$${price.toFixed(2)}`;
};

const getUpsidePotential = (current, high) => (((high - current) / current) * 100).toFixed(1);
const getCurrentPosition = (current, low, high) => ((current - low) / (high - low)) * 100;

const toggleSentinel = (sentinel) => {
const isSelected = selectedSentinels.some(s => s.ticker === sentinel.ticker);
if (isSelected) {
setSelectedSentinels(selectedSentinels.filter(s => s.ticker !== sentinel.ticker));
setDeselectedSentinels([…deselectedSentinels, sentinel]);
} else {
setSelectedSentinels([…selectedSentinels, sentinel]);
setDeselectedSentinels(deselectedSentinels.filter(s => s.ticker !== sentinel.ticker));
}
};

const getCurrentIngressTickers = () => {
return ingressCarouselPage === 0 ? featuredTickers : [];
};

const showSearch = ingressCarouselPage === 0;

if (!currentSentinel) return <div>Loading…</div>;

return (
<div className="stock-forecast-container">
<div className="forecast-wrapper">

```
    {isAdminMode && <div className="admin-badge">🔧 Admin Mode</div>}

    <div className="sentinel-header-single">
      <div className="sentinel-content">
        <div className="sentinel-info">
          <div className="ticker-row">
            <h1 className="sentinel-ticker">{currentSentinel.ticker}</h1>
            <span className="sentinel-name">{currentSentinel.name}</span>
          </div>
          <p className="sentinel-price">{formatPrice(currentSentinel.current, currentSentinel.ticker)}</p>
        </div>
        <div className="sentinel-change">
          <div className={`change-indicator ${currentSentinel.change >= 0 ? 'positive' : 'negative'}`}>
            <span>{currentSentinel.change >= 0 ? '↑' : '↓'}</span>
            <span className="change-percent">
              {currentSentinel.change >= 0 ? '+' : ''}{currentSentinel.changePercent}%
            </span>
          </div>
        </div>
      </div>
      
      <div className="sentinel-stats">
        <div className="stat-item">
          <p className="stat-label">PREV HIGH</p>
          <p className="stat-value">{formatPrice(currentSentinel.prevHigh, currentSentinel.ticker)}</p>
        </div>
        <div className="stat-item">
          <p className="stat-label">PREV LOW</p>
          <p className="stat-value">{formatPrice(currentSentinel.prevLow, currentSentinel.ticker)}</p>
        </div>
      </div>
    </div>

    {showSearch && (
      <div className="controls-section">
        <div className="search-container">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="ticker-search"
            placeholder="Search Ticker"
            value={searchTicker}
            onChange={(e) => setSearchTicker(e.target.value)}
          />
        </div>
      </div>
    )}

    <div className="confluence-banner">
      <div className="confluence-score">
        <span className="score-label">Entry Score</span>
        <span className="score-value">{confluenceScore.total.toFixed(0)}/100</span>
      </div>
      <div className="lunar-info">
        <span className="lunar-phase">{lunarEvent.currentPhase}</span>
        <span className="lunar-next">Next: {lunarEvent.nextPhase} in {lunarEvent.daysUntil}d</span>
      </div>
    </div>

    <div className="forecast-header">
      <h2 className="forecast-title">Current Ingress</h2>
      <div className="ingress-display">
        <span className="ingress-text">{currentIngress.name} {currentIngress.symbol}</span>
      </div>
    </div>

    <div className="ingress-carousel-controls">
      <button className={`carousel-page-btn ${ingressCarouselPage === 0 ? 'active' : ''}`} onClick={() => setIngressCarouselPage(0)}>
        Featured
      </button>
      <button className={`carousel-page-btn ${ingressCarouselPage === 1 ? 'active' : ''}`} onClick={() => setIngressCarouselPage(1)}>
        All
      </button>
    </div>

    <div className="forecast-list">
      {getCurrentIngressTickers().map((stock, idx) => (
        <div key={idx} className="forecast-card">
          <div className="card-header">
            <div className="ticker-info">
              <div>
                <h3 className="ticker-symbol">{stock.ticker}</h3>
                <p className="forecast-period">{stock.days} days</p>
              </div>
            </div>
            <div className="current-price-section">
              <p className="price-label">Current</p>
              <p className="current-price">${stock.current}</p>
            </div>
          </div>

          <div className="price-range-section">
            <div className="range-labels">
              <span className="range-low">Low ${stock.lowTarget}</span>
              <span className="upside-label">+{getUpsidePotential(stock.current, stock.highTarget)}% upside</span>
              <span className="range-high">High ${stock.highTarget}</span>
            </div>
            <div className="range-bar-container">
              <div className="range-bar"></div>
              <div className="current-position" style={{ left: `${getCurrentPosition(stock.current, stock.lowTarget, stock.highTarget)}%` }}></div>
            </div>
          </div>

          <div className="target-range">
            <span className="target-label">Target Range: </span>
            <span className="target-values">${stock.lowTarget} - ${stock.highTarget}</span>
          </div>
        </div>
      ))}
    </div>

    <button className="planetary-map-btn" onClick={() => setShowPlanetaryMap(true)}>
      📍
    </button>

    <button className="bottom-menu-btn" onClick={() => setShowOverlay(true)}>
      ☰
    </button>

    <div className="forecast-footer">
      <p className="disclaimer">Not financial advice · DYOR</p>
    </div>
  </div>

  {showOverlay && (
    <div className="overlay-backdrop" onClick={() => setShowOverlay(false)}>
      <div className="overlay-panel" onClick={(e) => e.stopPropagation()}>
        <div className="overlay-header">
          <h2 className="overlay-title">Sentinels</h2>
          <button className="icon-btn" onClick={() => setShowOverlay(false)}>✕</button>
        </div>

        <div className="overlay-content">
          {deselectedSentinels.length > 0 && (
            <div className="sentinel-group">
              <h3 className="group-title">Add Back</h3>
              <div className="sentinel-list">
                {deselectedSentinels.map((sentinel) => (
                  <div key={sentinel.ticker} className="sentinel-item deselected" onClick={() => toggleSentinel(sentinel)}>
                    <div className="sentinel-item-info">
                      <span className="sentinel-item-ticker">{sentinel.ticker}</span>
                      <span className="sentinel-item-name">{sentinel.name}</span>
                    </div>
                    <span>➕</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {Object.entries(sentinelGroups).map(([groupName, sentinels]) => (
            <div key={groupName} className="sentinel-group">
              <h3 className="group-title">{groupName}</h3>
              <div className="sentinel-list">
                {sentinels.map((sentinel) => {
                  const isSelected = selectedSentinels.some(s => s.ticker === sentinel.ticker);
                  return (
                    <div key={sentinel.ticker} className={`sentinel-item ${isSelected ? 'selected' : ''}`} onClick={() => toggleSentinel(sentinel)}>
                      <div className="sentinel-item-info">
                        <span className="sentinel-item-ticker">{sentinel.ticker}</span>
                        <span className="sentinel-item-name">{sentinel.name}</span>
                      </div>
                      <span className="sentinel-item-price">{formatPrice(sentinel.current, sentinel.ticker)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )}

  {showPlanetaryMap && (
    <div className="overlay-backdrop" onClick={() => setShowPlanetaryMap(false)}>
      <div className="planetary-map-panel" onClick={(e) => e.stopPropagation()}>
        <div className="overlay-header">
          <h2 className="overlay-title">Planetary Positions</h2>
          <button className="icon-btn" onClick={() => setShowPlanetaryMap(false)}>✕</button>
        </div>
        <div className="planetary-map-content">
          <div className="zodiac-wheel">
            <div className="wheel-center">
              <span className="center-text">Tropical Zodiac</span>
              <span className="center-subtext">{new Date().toUTCString()}</span>
            </div>
          </div>
          
          <div className="planet-positions">
            {Object.entries(getPlanetaryPositions()).map(([planet, degree]) => (
              <div key={planet} className="planet-marker">
                <span className="planet-name">{planet.toUpperCase()}</span>
                <span className="planet-degree">{degree.toFixed(1)}°</span>
              </div>
            ))}
          </div>
          
          <div className="aspect-breakdown">
            <h3>Active Aspects</h3>
            <div className="aspect-list">
              {confluenceScore.aspects.tier1.map((aspect, idx) => (
                <div key={idx} className="aspect-item tier1">
                  <span>{aspect.planet.toUpperCase()}</span>
                  <span>{aspect.aspect}° ({aspect.orb.toFixed(1)}° orb)</span>
                  <span>+{aspect.score.toFixed(0)} pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )}
</div>
```

);
};

export default StockForecast;