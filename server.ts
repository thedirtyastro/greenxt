import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { leadPayloadSchema, scoreLeadPriority } from './src/lib/leads';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), '.data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');

interface StoredLead {
  referenceCode: string;
  priority: 'hot' | 'warm' | 'standard';
  createdAt: string;
  ipHash: string;
  payload: Record<string, unknown>;
}

const ipRateMap = new Map<string, number[]>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 20;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const history = (ipRateMap.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (history.length >= MAX_REQUESTS_PER_WINDOW) {
    ipRateMap.set(ip, history);
    return true;
  }
  history.push(now);
  ipRateMap.set(ip, history);
  return false;
}

function generateReferenceCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'GXT-';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function appendLeadRecord(record: StoredLead): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  let existing: StoredLead[] = [];
  if (fs.existsSync(LEADS_FILE)) {
    try {
      existing = JSON.parse(fs.readFileSync(LEADS_FILE, 'utf-8')) as StoredLead[];
    } catch {
      existing = [];
    }
  }
  existing.push(record);
  fs.writeFileSync(LEADS_FILE, JSON.stringify(existing, null, 2), 'utf-8');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'greenxt-solution' });
  });

  app.post('/api/leads', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many requests from this network. Please wait a few minutes or call us directly.',
      });
      return;
    }

    const parsed = leadPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      res.status(400).json({
        ok: false,
        error: firstIssue?.message || 'Please check your form details and try again.',
      });
      return;
    }

    // Honeypot bot check
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      res.status(200).json({
        ok: true,
        referenceCode: 'GXT-BOTCHK',
        priority: 'standard',
        createdAt: new Date().toISOString(),
      });
      return;
    }

    const referenceCode = generateReferenceCode();
    const priority = scoreLeadPriority({
      segment: parsed.data.segment,
      qualifier: parsed.data.qualifier,
    });
    const createdAt = new Date().toISOString();

    const { website: _omitHoneypot, ...cleanPayload } = parsed.data;
    appendLeadRecord({
      referenceCode,
      priority,
      createdAt,
      ipHash: Buffer.from(clientIp).toString('base64').slice(0, 12),
      payload: cleanPayload,
    });

    res.status(201).json({
      ok: true,
      referenceCode,
      priority,
      createdAt,
    });
  });

  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send('User-agent: *\nAllow: /\nSitemap: /sitemap.xml\n');
  });

  app.get('/sitemap.xml', (req, res) => {
    const base = `${req.protocol}://${req.get('host')}`;
    const routes = ['/', '/solar-for-homes', '/solar-for-farms', '/solar-for-industry', '/privacy-policy'];
    const urls = routes
      .map((r) => `  <url><loc>${base}${r}</loc><changefreq>weekly</changefreq></url>`)
      .join('\n');
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`
    );
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GreenXT server listening on http://localhost:${PORT}`);
  });
}

startServer();
