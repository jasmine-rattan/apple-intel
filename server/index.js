const express = require('express');
const cors = require('cors');
const path = require('path');
const Parser = require('rss-parser');

const app = express();
const parser = new Parser({
  timeout: 12000,
  headers: { 'User-Agent': 'AppleIntel/1.0 News Aggregator' },
  customFields: {
    item: [
      ['content:encoded', 'fullContent'],
      ['media:content', 'mediaContent'],
    ]
  }
});

app.use(cors());
app.use(express.json());

const RSS_FEEDS = [
  { url: 'https://feeds.macrumors.com/MacRumors-All', source: 'MacRumors' },
  { url: 'https://9to5mac.com/feed/', source: '9to5Mac' },
  { url: 'https://appleinsider.com/rss/news/', source: 'AppleInsider' },
  { url: 'https://www.theverge.com/rss/apple/index.xml', source: 'The Verge' },
  { url: 'https://www.cultofmac.com/feed/', source: 'Cult of Mac' },
  { url: 'https://www.macworld.com/feed/', source: 'Macworld' },
];

const APPLE_LEADERS = [
  { name: 'Tim Cook', role: 'CEO', initials: 'TC', color: '#1a1a2e' },
  { name: 'Craig Federighi', role: 'SVP Software Engineering', initials: 'CF', color: '#16213e' },
  { name: 'Greg Joswiak', role: 'SVP Worldwide Marketing', initials: 'GJ', color: '#0f3460' },
  { name: 'Eddy Cue', role: 'SVP Services', initials: 'EC', color: '#533483' },
  { name: 'John Ternus', role: 'SVP Hardware Engineering', initials: 'JT', color: '#2b4865' },
  { name: 'Katherine Adams', role: 'SVP & General Counsel', initials: 'KA', color: '#3d5a80' },
];

const TAG_RULES = [
  // Products
  { label: 'iPhone',        keywords: ['iphone'],                                          color: '#0071e3', bg: '#e8f2ff' },
  { label: 'iPad',          keywords: ['ipad', 'ipados'],                                  color: '#34aadc', bg: '#e6f5fc' },
  { label: 'Mac',           keywords: ['macbook', 'imac', 'mac pro', 'mac mini', 'mac studio', 'macos', ' mac '], color: '#3a3a3c', bg: '#f0f0f0' },
  { label: 'Apple Watch',   keywords: ['apple watch', 'watchos'],                          color: '#ff3b30', bg: '#fff0ef' },
  { label: 'AirPods',       keywords: ['airpods', 'airpod'],                               color: '#5856d6', bg: '#f0effd' },
  { label: 'Vision Pro',    keywords: ['vision pro', 'visionos', 'spatial computing'],     color: '#bf5af2', bg: '#f9eeff' },
  { label: 'HomePod',       keywords: ['homepod'],                                         color: '#ff9f0a', bg: '#fff6e5' },
  { label: 'Apple TV',      keywords: ['apple tv', 'tvos'],                                color: '#1c1c1e', bg: '#ebebeb' },
  // Software & Services
  { label: 'iOS',           keywords: ['ios 1', 'ios update', 'ios beta'],                 color: '#007aff', bg: '#e5f1ff' },
  { label: 'App Store',     keywords: ['app store', 'app review', 'developer fee'],        color: '#0a84ff', bg: '#e5f2ff' },
  { label: 'Apple Intelligence', keywords: ['apple intelligence', 'apple ai'],             color: '#ff8800', bg: '#fff3e5' },
  { label: 'Siri',          keywords: ['siri'],                                            color: '#bf5af2', bg: '#f9eeff' },
  { label: 'iCloud',        keywords: ['icloud'],                                          color: '#32ade6', bg: '#e5f6fc' },
  { label: 'Apple Pay',     keywords: ['apple pay', 'apple card', 'apple wallet'],         color: '#34c759', bg: '#eafaf0' },
  { label: 'Services',      keywords: ['apple music', 'apple tv+', 'apple arcade', 'apple news+', 'apple fitness+'], color: '#ff375f', bg: '#ffebef' },
  // Topics
  { label: 'AI',            keywords: ['artificial intelligence', ' ai ', 'machine learning', 'llm', 'chatgpt', 'openai', 'gemini', 'claude', 'generative'], color: '#ff8800', bg: '#fff3e5' },
  { label: 'Security',      keywords: ['security', 'vulnerability', 'malware', 'privacy', 'encryption', 'ransomware', 'phishing', 'zero-day'], color: '#ff3b30', bg: '#fff0ef' },
  { label: 'Earnings',      keywords: ['earnings', 'revenue', 'stock', 'aapl', 'financial results', 'profit', 'quarterly', 'wall street'], color: '#34c759', bg: '#eafaf0' },
  { label: 'Legal',         keywords: ['lawsuit', 'antitrust', 'court', 'doj', 'eu ruling', 'regulation', 'fine', 'regulatory', 'settlement'], color: '#ff9f0a', bg: '#fff6e5' },
  { label: 'Chips',         keywords: ['m4', 'm5', 'm6', 'a18', 'a19', 'chip', 'silicon', 'c1', 'neural engine', 'processor', 'semiconductor'], color: '#636366', bg: '#f0f0f0' },
  { label: 'Accessories',   keywords: ['magic keyboard', 'magic mouse', 'trackpad', 'apple pencil', 'charger', 'magsafe', 'accessory'], color: '#8e8e93', bg: '#f2f2f7' },
];

function generateTags(title, snippet, category) {
  const text = `${title} ${snippet}`.toLowerCase();
  const tags = [];

  // Always start with the article category if it's not generic
  if (category === 'Rumors') {
    tags.push({ label: 'Rumor', color: '#9b59b6', bg: '#f5eef8' });
  } else if (category === 'Analysis') {
    tags.push({ label: 'Analysis', color: '#2980b9', bg: '#eaf4fb' });
  }

  // Match keyword rules, cap total at 5
  for (const rule of TAG_RULES) {
    if (tags.length >= 5) break;
    if (tags.some(t => t.label === rule.label)) continue;
    if (rule.keywords.some(kw => text.includes(kw))) {
      tags.push({ label: rule.label, color: rule.color, bg: rule.bg });
    }
  }

  return tags;
}

function categorize(title, snippet) {
  const text = `${title} ${snippet}`.toLowerCase();
  const rumorWords = ['rumor', 'leak', 'leaked', 'reportedly', 'alleged', 'sources say', 'exclusive', 'planned', 'planning', 'upcoming', 'insider', 'report:', 'report says', 'could be', 'might be'];
  const analysisWords = ['analysis', 'opinion', 'review', 'how apple', 'why apple', 'editorial', 'commentary', 'explained', 'breakdown', 'deep dive', 'hands-on'];
  if (rumorWords.some(w => text.includes(w))) return 'Rumors';
  if (analysisWords.some(w => text.includes(w))) return 'Analysis';
  return 'Latest News';
}

function stripHtml(html) {
  return (html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Strip RSS source-name prefixes that some feeds inject (e.g. "Macworld Aside from...")
function cleanContent(text, source) {
  const prefixes = [source + ' ', source + ': ', source + '- '];
  for (const prefix of prefixes) {
    if (text.startsWith(prefix)) return text.slice(prefix.length).trim();
  }
  return text;
}

// Strip common RSS call-to-action trailers and find the last full sentence
function smartExcerpt(text, maxLen = 700) {
  const trailers = [
    /Continue Reading on \w[\w ]*[.|]*/gi,
    /Read (more|full article) (at|on) [^.]+\./gi,
    /Discuss on our Forums\.?/gi,
    /\| Discuss[^.]*$/gi,
    /Read more\.?$/gi,
  ];
  let cleaned = text;
  for (const re of trailers) cleaned = cleaned.replace(re, '').trim();

  if (cleaned.length <= maxLen) return cleaned;

  const truncated = cleaned.slice(0, maxLen);
  const lastSentence = Math.max(
    truncated.lastIndexOf('. '),
    truncated.lastIndexOf('! '),
    truncated.lastIndexOf('? ')
  );
  if (lastSentence > maxLen * 0.4) return truncated.slice(0, lastSentence + 1).trim();
  return truncated.trim() + '…';
}

let cache = { news: [], timestamp: 0 };
const CACHE_TTL = 5 * 60 * 1000;

async function fetchAllNews() {
  const allItems = [];

  const results = await Promise.allSettled(
    RSS_FEEDS.map(async ({ url, source }) => {
      const feed = await parser.parseURL(url);
      return feed.items.slice(0, 15).map(item => {
        const rawSnippet = item.contentSnippet || item.summary || item.description || '';
        const rawContent = item.fullContent || item.content || item.contentSnippet || '';
        const snippet = smartExcerpt(cleanContent(stripHtml(rawSnippet), source), 300);
        const content = smartExcerpt(cleanContent(stripHtml(rawContent), source), 3000);
        const category = categorize(item.title || '', snippet);
        return {
          id: item.guid || item.link || `${source}-${item.title}`,
          title: (item.title || 'Untitled').trim(),
          snippet,
          content: content || snippet,
          source,
          articleUrl: item.link,
          date: item.isoDate || item.pubDate || new Date().toISOString(),
          category,
          tags: generateTags(item.title || '', snippet, category),
        };
      });
    })
  );

  results.forEach((result, i) => {
    if (result.status === 'fulfilled') {
      allItems.push(...result.value);
    } else {
      console.error(`Failed to fetch ${RSS_FEEDS[i].source}:`, result.reason?.message);
    }
  });

  const seen = new Set();
  return allItems
    .filter(item => item.title && item.articleUrl)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .filter(item => {
      const key = item.title.toLowerCase().slice(0, 70);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

async function getNews() {
  if (Date.now() - cache.timestamp < CACHE_TTL && cache.news.length > 0) {
    return cache.news;
  }
  cache.news = await fetchAllNews();
  cache.timestamp = Date.now();
  return cache.news;
}

app.get('/api/news', async (req, res) => {
  try {
    const news = await getNews();
    res.json(news);
  } catch (err) {
    console.error('Error in /api/news:', err);
    if (cache.news.length > 0) return res.json(cache.news);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

app.get('/api/leadership', async (req, res) => {
  try {
    const news = await getNews();
    const leadership = APPLE_LEADERS.map(leader => {
      const names = leader.name.toLowerCase().split(' ');
      const mentions = news.filter(item => {
        const text = `${item.title} ${item.snippet}`.toLowerCase();
        return names.some(n => n.length > 3 && text.includes(n));
      });
      return {
        ...leader,
        latestMention: mentions[0] || null,
        mentionCount: mentions.length,
      };
    });
    res.json(leadership);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch leadership data' });
  }
});

app.post('/api/summary', async (req, res) => {
  const { title, content } = req.body;

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.json({ summary: smartExcerpt(content, 600) || 'Click the source link to read the full article.' });
  }

  try {
    const Anthropic = require('@anthropic-ai/sdk');
    const anthropic = new Anthropic();
    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 200,
      messages: [{
        role: 'user',
        content: `Summarize this Apple news article in 2-3 concise, informative sentences for a news aggregator. Be factual and direct.\n\nTitle: ${title}\n\nContent: ${content}`
      }]
    });
    res.json({ summary: message.content[0].text });
  } catch (err) {
    console.error('Summary generation failed:', err.message);
    res.json({ summary: smartExcerpt(content, 600) });
  }
});

// Serve built React app in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`AppleIntel API running on http://localhost:${PORT}`);
  getNews().catch(console.error);
});
