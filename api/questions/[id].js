const { questions, cors } = require('../_lib');

// GET /api/questions/{id}
module.exports = (req, res) => {
  cors(res);
  const q = questions.find(x => x.id === Number(req.query.id));
  if (q) res.json(q);
  else res.status(404).json({ error: 'not found' });
};
