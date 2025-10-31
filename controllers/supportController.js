const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', 'data');
const MESSAGES_FILE = path.join(DATA_PATH, 'support_messages.json');

function ensureDataDir(){
  if (!fs.existsSync(DATA_PATH)) fs.mkdirSync(DATA_PATH);
  if (!fs.existsSync(MESSAGES_FILE)) fs.writeFileSync(MESSAGES_FILE, '[]');
}

exports.postMessage = (req, res) => {
  const { name, text } = req.body;
  if (!name || !text) return res.status(400).json({ error: 'name and text required' });
  ensureDataDir();
  const messages = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8')) || [];
  const msg = { id: Date.now(), name, text, createdAt: new Date().toISOString() };
  messages.push(msg);
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
  res.status(201).json({ message: 'sent' });
};
