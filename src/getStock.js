import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function cleanEmTags(str) {
  return str?.replace(/<\/?em>/g, '').toLowerCase();
}

// Helper to avoid duplicates in cache by unique key: source_id + symbol
function uniqueTickerKey(ticker) {
  return `${ticker.source_id || ticker.exchange}_${cleanEmTags(ticker.symbol)}`;
}

async function findOrFetchTicker({ type, search }, options = {}) {
  const tickerListPath = options.tickerPath || path.join(__dirname, 'assets', 'tickerList.json');
  let tickerList = [];

  // Load local ticker cache
  try {
    const fileContent = await fs.readFile(tickerListPath, 'utf-8');
    tickerList = JSON.parse(fileContent);
  } catch (err) {
    console.warn('Could not load tickerList.json:', err.message);
  }

  // Extract exchange and symbol from search input
  const [exchangeRaw, symbolRaw] = search.split('_');
  if (!exchangeRaw || !symbolRaw) {
    throw new Error('Search parameter must be in format "exchange_symbol"');
  }
  const exchange = exchangeRaw.toUpperCase(); // to match source_id in API
  const symbol = symbolRaw.toLowerCase();

  // Try local match first
  const localMatch = tickerList.find(item => {
    const itemSymbolClean = cleanEmTags(item.symbol) || '';
    const symbolMatch = `${(item.source_id || item.exchange).toUpperCase()}_${itemSymbolClean.toUpperCase()}` === search.toUpperCase()
      || (item.source_id?.toUpperCase() === exchange && itemSymbolClean.startsWith(symbol));
    const typeMatch = !type || (item.type && item.type.toLowerCase() === type.toLowerCase());
    return symbolMatch && typeMatch;
  });

  if (localMatch) {
    console.log('Found ticker in local cache:', localMatch.symbol);
    return localMatch;
  }

  // Prepare API search
  const isBond = type?.toLowerCase() === 'bonds';
  const baseUrl = 'https://symbol-search.tradingview.com/local_search/v3/';
  let start = 0;
  const limit = options.limit || 200;
  const maxTries = Math.ceil(limit / 50);

  // Track keys of tickers already in cache for deduplication
  const existingKeys = new Set(tickerList.map(uniqueTickerKey));

  let matchedTicker = null;

  for (let i = 0; i < maxTries; i++) {
    const params = new URLSearchParams(
      isBond
        ? {
            text: symbol,
            hl: '1',
            exchange: 'AMEX,BSE,CBOE,NASDAQ,NSE,NYSE',
            lang: 'en',
            only_has_options: 'true',
            domain: 'production',
            sort_by_country: 'US',
            promo: 'true',
            start: String(start),
          }
        : {
            text: symbol,
            hl: '1',
            exchange: '',
            lang: 'en',
            search_type: type,
            promo: 'true',
            start: String(start),
          }
    );

    const url = `${baseUrl}?${params.toString()}`;
    console.log('Fetching:', url);

    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0',
          Accept: 'application/json',
          Referer: 'https://www.tradingview.com/',
          Origin: 'https://www.tradingview.com',
          'X-Requested-With': 'XMLHttpRequest',
        },
      });

      const json = await res.json();
      const results = json.symbols || json;

      if (!Array.isArray(results)) {
        console.error('Unexpected response format:', json);
        break;
      }

      // Process all tickers in this batch
      for (const item of results) {
        const cleanedSymbol = cleanEmTags(item.symbol);
        const key = `${item.source_id || item.exchange}_${cleanedSymbol}`;

        // Save ticker if not already cached
        if (!existingKeys.has(key)) {
          const cachedEntry = { ...item, symbol: cleanedSymbol };
          tickerList.push(cachedEntry);
          existingKeys.add(key);
        }

        // Check if this item matches the requested ticker
        if (
          !matchedTicker &&
          item.source_id?.toUpperCase() === exchange &&
          cleanedSymbol.startsWith(symbol) &&
          (!type || item.type.toLowerCase() === type.toLowerCase())
        ) {
          matchedTicker = { ...item, symbol: cleanedSymbol };
        }
      }

      // Save updated tickerList to file each iteration (optional: can move after loop for better perf)
      await fs.writeFile(tickerListPath, JSON.stringify(tickerList, null, 2), 'utf-8');

      if (matchedTicker) {
        console.log('Matched ticker found:', matchedTicker.symbol);
        return matchedTicker;
      }

      if (results.length < 50) break;
      start += 50;
    } catch (err) {
      console.error('Failed to fetch from TradingView:', err.message);
      break;
    }
  }

  console.log('Ticker not found');
  return null;
}



export { findOrFetchTicker };
