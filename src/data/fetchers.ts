// ============================================================
// DATA FETCHING LAYER
// Fetches real-time data for visual elements
// Supports: CoinGecko (crypto), NewsAPI/RSS (headlines)
// ============================================================

// CoinGecko API (free, no key required)
const COINGECKO_API = "https://api.coingecko.com/api/v3";

// Map common crypto symbols to CoinGecko IDs
const CRYPTO_ID_MAP: Record<string, string> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  SOL: "solana",
  ADA: "cardano",
  DOT: "polkadot",
  AVAX: "avalanche-2",
  MATIC: "matic-network",
  LINK: "chainlink",
  UNI: "uniswap",
  AAVE: "aave",
  XRP: "ripple",
  DOGE: "dogecoin",
  ADA: "cardano",
  ATOM: "cosmos",
  LTC: "litecoin",
};

// Fetch crypto price history (7 days)
export async function fetchCryptoHistory(
  cryptoIdOrSymbol: string,
  days: number = 7
): Promise<CryptoPriceData | null> {
  try {
    // Map symbol to ID if needed
    const id = CRYPTO_ID_MAP[cryptoIdOrSymbol.toUpperCase()] || cryptoIdOrSymbol.toLowerCase();
    
    const res = await fetch(
      `${COINGECKO_API}/coins/${id}/market_chart?vs_currency=usd&days=${days}`,
      { next: { revalidate: 60 } } // Cache for 1 min
    );
    
    if (!res.ok) {
      console.error(`CoinGecko error for ${id}: ${res.status}`);
      return null;
    }
    
    const data = await res.json();
    
    // Transform to simpler format
    const prices = data.prices?.slice(-168) || []; // Last 7 days of hourly data
    const transformed: CryptoPriceData = {
      symbol: id,
      prices: prices.map((p: [number, number]) => ({
        timestamp: p[0],
        price: p[1],
        date: new Date(p[0]).toISOString(),
      })),
      currentPrice: prices[prices.length - 1]?.[1] || 0,
      priceChange24h: ((prices[prices.length - 1]?.[1] - prices[prices.length - 48]?.[1]) / prices[prices.length - 48]?.[1]) * 100 || 0,
      high24h: Math.max(...prices.map((p: [number, number]) => p[1])),
      low24h: Math.min(...prices.map((p: [number, number]) => p[1])),
      lastUpdated: new Date().toISOString(),
    };
    
    return transformed;
  } catch (error) {
    console.error("Crypto fetch error:", error);
    return null;
  }
}

// Fetch current prices for multiple cryptos
export async function fetchCryptoPrices(
  symbols: string[]
): Promise<Record<string, CryptoPriceSummary>> {
  try {
    const ids = symbols.map(s => CRYPTO_ID_MAP[s.toUpperCase()] || s.toLowerCase()).join(",");
    
    const res = await fetch(
      `${COINGECKO_API}/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`,
      { next: { revalidate: 30 } }
    );
    
    if (!res.ok) return {};
    
    const data = await res.json();
    
    const result: Record<string, CryptoPriceSummary> = {};
    symbols.forEach(symbol => {
      const id = CRYPTO_ID_MAP[symbol.toUpperCase()] || symbol.toLowerCase();
      if (data[id]) {
        result[symbol.toUpperCase()] = {
          price: data[id].usd,
          change24h: data[id].usd_24h_change || 0,
        };
      }
    });
    
    return result;
  } catch (error) {
    console.error("Crypto prices fetch error:", error);
    return {};
  }
}

// --------------------------------------------------------
// NEWS FETCHING (using GNews API or RSS fallback)
// --------------------------------------------------------

// Free GNews API - get key from env or use fallback
const GNEWS_API_KEY = process.env.GNEWS_API_KEY || "";
const GNEWS_BASE = "https://gnews.io/api/v4";

// Fetch news for a topic/company
export async function fetchNews(
  query: string,
  maxResults: number = 5
): Promise<NewsArticle[]> {
  try {
    // Try GNews first if API key exists
    if (GNEWS_API_KEY) {
      const res = await fetch(
        `${GNEWS_BASE}/search?q=${encodeURIComponent(query)}&lang=en&max=${maxResults}&apikey=${GNEWS_API_KEY}`,
        { next: { revalidate: 300 } }
      );
      
      if (res.ok) {
        const data = await res.json();
        return data.articles?.slice(0, maxResults).map((a: { title?: string; description?: string; source?: { name?: string }; url?: string; image?: string; publishedAt?: string }) => ({
          title: a.title,
          description: a.description,
          source: a.source?.name,
          url: a.url,
          image: a.image,
          publishedAt: a.publishedAt,
        })) || [];
      }
    }
    
    // Fallback: Use Bing News RSS via RSS2JSON
    const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
    const rssRes = await fetch(
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}&count=${maxResults}`
    );
    
    if (rssRes.ok) {
      const rssData = await rssRes.json();
      return rssData.items?.slice(0, maxResults).map((item: { title?: string; description?: string; author?: string; link?: string; thumbnail?: string; enclosure?: { link?: string }; pubDate?: string }) => ({
        title: item.title,
        description: item.description?.replace(/<[^>]*>/g, "").slice(0, 200),
        source: item.author || "Google News",
        url: item.link,
        image: item.thumbnail || item.enclosure?.link,
        publishedAt: item.pubDate,
      })) || [];
    }
    
    return [];
  } catch (error) {
    console.error("News fetch error:", error);
    return [];
  }
}

// Extract entities from transcript for data fetching
export function extractEntitiesFromTranscript(
  transcript: TranscriptWord[]
): ExtractedEntities {
  const entities: ExtractedEntities = {
    cryptos: [],
    companies: [],
    numbers: [],
    topics: [],
  };
  
  // Common crypto keywords
  const cryptoKeywords = ["BTC", "ETH", "SOL", "bitcoin", "ethereum", "crypto", "coin", "token"];
  const numberPatterns = [
    /\$\d+(?:,\d{3})*(?:\.\d+)?/g, // $1,000,000
    /\d+(?:,\d{3})+(?:\.\d+)?%/g,  // 50%
    /\d+(?:,\d{3})+/g,             // 1,000,000
  ];
  
  const text = transcript.map(t => t.text).join(" ").toLowerCase();
  
  // Extract cryptos mentioned
  transcript.forEach(word => {
    const wordLower = word.text.toLowerCase();
    if (cryptoKeywords.some(k => wordLower.includes(k.toLowerCase()))) {
      // Try to find the specific crypto
      Object.keys(CRYPTO_ID_MAP).forEach(sym => {
        if (wordLower.includes(sym.toLowerCase()) && !entities.cryptos.includes(sym)) {
          entities.cryptos.push(sym);
        }
      });
    }
  });
  
  // Extract numbers/money
  transcript.forEach(word => {
    numberPatterns.forEach(pattern => {
      const matches = word.text.match(pattern);
      if (matches) {
        matches.forEach(m => entities.numbers.push(m));
      }
    });
  });
  
  // Extract company names (simple heuristic - capitalized words)
  transcript.forEach(word => {
    if (
      word.text.length > 2 &&
      /^[A-Z][a-z]+$/.test(word.text) &&
      !["The", "This", "That", "According", "According"].includes(word.text)
    ) {
      entities.companies.push(word.text);
    }
  });
  
  // Dedupe
  entities.cryptos = [...new Set(entities.cryptos)];
  entities.companies = [...new Set(entities.companies)];
  entities.numbers = [...new Set(entities.numbers)];
  
  return entities;
}

// --------------------------------------------------------
// TYPES
// --------------------------------------------------------

export interface CryptoPriceData {
  symbol: string;
  prices: Array<{ timestamp: number; price: number; date: string }>;
  currentPrice: number;
  priceChange24h: number;
  high24h: number;
  low24h: number;
  lastUpdated: string;
}

export interface CryptoPriceSummary {
  price: number;
  change24h: number;
}

export interface NewsArticle {
  title: string;
  description: string;
  source: string;
  url: string;
  image?: string;
  publishedAt: string;
}

export interface TranscriptWord {
  text: string;
  start: number;
  end: number;
  type?: string;
}

export interface ExtractedEntities {
  cryptos: string[];
  companies: string[];
  numbers: string[];
  topics: string[];
}