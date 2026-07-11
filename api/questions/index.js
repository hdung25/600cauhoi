const { questions, cors } = require('../_lib');

// GET /api/questions?topic=1..6&critical=true&offset=0&limit=50
module.exports = (req, res) => {
  cors(res);
  let out = questions;
  if (req.query.topic) out = out.filter(q => q.topicId === Number(req.query.topic));
  if (req.query.critical === 'true') out = out.filter(q => q.critical);
  const total = out.length;
  const offset = Number(req.query.offset || 0);
  const limit = Math.min(Number(req.query.limit || total), 600);
  out = out.slice(offset, offset + limit);
  res.json({ total, offset, count: out.length, questions: out });
};
