// Dùng chung cho các serverless function
const questions = require('../data/questions.json');

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, max-age=3600');
}

module.exports = { questions, cors };
