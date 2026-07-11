// API server cho bộ 600 câu hỏi sát hạch lái xe — Node thuần, không cần npm install
// Chạy: node server.js  (mặc định cổng 3000, đổi bằng biến môi trường PORT)
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const questions = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'questions.json'), 'utf8'));

const topics = [];
for (const q of questions) {
  if (!topics.some(t => t.id === q.topicId)) {
    topics.push({ id: q.topicId, name: q.topicName, count: 0 });
  }
  topics.find(t => t.id === q.topicId).count++;
}

const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=3600',
  });
  res.end(body);
}

http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const p = url.pathname;

  // GET /images/cauNNN.png
  if (p.startsWith('/images/')) {
    const file = path.join(DATA_DIR, 'images', path.basename(p));
    if (fs.existsSync(file)) {
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=86400',
      });
      fs.createReadStream(file).pipe(res);
    } else {
      sendJson(res, 404, { error: 'image not found' });
    }
    return;
  }

  // GET /api/topics
  if (p === '/api/topics') return sendJson(res, 200, topics);

  // GET /api/questions/123
  const m = p.match(/^\/api\/questions\/(\d+)$/);
  if (m) {
    const q = questions.find(x => x.id === Number(m[1]));
    return q ? sendJson(res, 200, q) : sendJson(res, 404, { error: 'not found' });
  }

  // GET /api/questions?topic=5&critical=true&offset=0&limit=50
  if (p === '/api/questions') {
    let out = questions;
    if (url.searchParams.has('topic')) {
      out = out.filter(q => q.topicId === Number(url.searchParams.get('topic')));
    }
    if (url.searchParams.get('critical') === 'true') {
      out = out.filter(q => q.critical);
    }
    const total = out.length;
    const offset = Number(url.searchParams.get('offset') || 0);
    const limit = Math.min(Number(url.searchParams.get('limit') || total), 600);
    out = out.slice(offset, offset + limit);
    return sendJson(res, 200, { total, offset, count: out.length, questions: out });
  }

  // GET /api/exam?count=25  — random đề thi, luôn kèm 1 câu điểm liệt
  if (p === '/api/exam') {
    const count = Math.min(Number(url.searchParams.get('count') || 25), 600);
    const crit = questions.filter(q => q.critical);
    const rest = questions.filter(q => !q.critical);
    const pick = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);
    const exam = [...pick(crit, 1), ...pick(rest, count - 1)].sort(() => Math.random() - 0.5);
    return sendJson(res, 200, { count: exam.length, questions: exam });
  }

  sendJson(res, 200, {
    name: '600 câu hỏi sát hạch lái xe API',
    endpoints: ['/api/topics', '/api/questions', '/api/questions/{id}',
      '/api/questions?topic=1..6&critical=true&offset=&limit=', '/api/exam?count=25', '/images/{file}'],
  });
}).listen(PORT, () => console.log(`API chạy tại http://localhost:${PORT}`));
