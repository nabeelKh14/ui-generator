import { NextResponse } from 'next/server';

interface RSSItem {
  title: string;
  source: string;
  pubDate: string;
  link: string;
}

function parseRSS(xmlStr: string): RSSItem[] {
  const items: RSSItem[] = [];
  // simple regex parsing for RSS since DOMParser isn't available in Node without jsdom
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = itemRegex.exec(xmlStr)) !== null) {
    const itemStr = match[1];
    const titleMatch = itemStr.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/) || itemStr.match(/<title>(.*?)<\/title>/);
    const sourceMatch = itemStr.match(/<source.*?>(.*?)<\/source>/);
    const pubDateMatch = itemStr.match(/<pubDate>(.*?)<\/pubDate>/);
    const linkMatch = itemStr.match(/<link>(.*?)<\/link>/);

    if (titleMatch) {
      items.push({
        title: titleMatch[1].replace(/ - [^-]+$/, ''), // remove source from title end
        source: sourceMatch ? sourceMatch[1] : 'Google News',
        pubDate: pubDateMatch ? pubDateMatch[1] : '',
        link: linkMatch ? linkMatch[1] : ''
      });
    }
  }
  return items;
}

const mockCMC = () => [
  {name:'Bitcoin',symbol:'BTC',quote:{USD:{price:67420,percent_change_24h:2.14,market_cap:1.32e12}}},
  {name:'Ethereum',symbol:'ETH',quote:{USD:{price:3541,percent_change_24h:-0.82,market_cap:4.25e11}}},
  {name:'BNB',symbol:'BNB',quote:{USD:{price:580,percent_change_24h:1.43,market_cap:8.4e10}}},
  {name:'Solana',symbol:'SOL',quote:{USD:{price:148,percent_change_24h:3.21,market_cap:6.7e10}}},
  {name:'XRP',symbol:'XRP',quote:{USD:{price:0.523,percent_change_24h:-1.12,market_cap:2.9e10}}},
  {name:'USDC',symbol:'USDC',quote:{USD:{price:1.00,percent_change_24h:0.01,market_cap:3.2e10}}},
];

export async function POST(req: Request) {
  try {
    const { queries, cmcKey } = await req.json();

    const allArts = [];
    for (const q of (queries || []).slice(0, 3)) {
      try {
        const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`;
        const r = await fetch(url, { signal: AbortSignal.timeout(9000) });
        const text = await r.text();
        const arts = parseRSS(text);
        allArts.push(...arts);
      } catch (err) {
        console.error('Error fetching news:', err);
      }
    }

    let cmc = [];
    if (cmcKey) {
      try {
        const r = await fetch('https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest?limit=10&convert=USD', {
          headers: { 'X-CMC_PRO_API_KEY': cmcKey, 'Accept': 'application/json' },
          signal: AbortSignal.timeout(8000)
        });
        if (!r.ok) throw new Error('CMC ' + r.status);
        const d = await r.json();
        cmc = d.data || mockCMC();
      } catch (e) {
        cmc = mockCMC();
      }
    } else {
      cmc = mockCMC();
    }

    return NextResponse.json({ arts: allArts, cmc });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Ingest API error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
