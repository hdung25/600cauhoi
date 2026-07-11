const { questions, cors } = require('./_lib');

module.exports = (req, res) => {
  cors(res);
  const topics = [];
  for (const q of questions) {
    let t = topics.find(x => x.id === q.topicId);
    if (!t) topics.push(t = { id: q.topicId, name: q.topicName, count: 0 });
    t.count++;
  }
  res.json(topics);
};
