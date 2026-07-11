const { questions, cors } = require('./_lib');

// GET /api/exam?count=25 — random đề thi, luôn kèm đúng 1 câu điểm liệt
module.exports = (req, res) => {
  cors(res);
  res.setHeader('Cache-Control', 'no-store'); // đề random, không cache
  const count = Math.min(Number(req.query.count || 25), 600);
  const crit = questions.filter(q => q.critical);
  const rest = questions.filter(q => !q.critical);
  const pick = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);
  const exam = [...pick(crit, 1), ...pick(rest, count - 1)].sort(() => Math.random() - 0.5);
  res.json({ count: exam.length, questions: exam });
};
