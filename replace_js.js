const fs = require('fs');
const path = require('path');

const jsDir = path.join(__dirname, 'public', 'js');

const emojiMap = {
  '⚡': '<i data-lucide="zap"></i>',
  '📊': '<i data-lucide="layout-dashboard"></i>',
  '📈': '<i data-lucide="trending-up"></i>',
  '📝': '<i data-lucide="file-text"></i>',
  '⚙️': '<i data-lucide="settings"></i>',
  '🚪': '<i data-lucide="log-out"></i>',
  '☰': '<i data-lucide="menu"></i>',
  '✕': '<i data-lucide="x"></i>',
  '📡': '<i data-lucide="satellite"></i>',
  '📋': '<i data-lucide="clipboard-list"></i>',
  '✅': '<i data-lucide="check-circle-2"></i>',
  '❌': '<i data-lucide="x-circle"></i>',
  '←': '<i data-lucide="arrow-left"></i>',
  '🔍': '<i data-lucide="search"></i>',
  '🗑️': '<i data-lucide="trash-2"></i>',
  '➕': '<i data-lucide="plus"></i>',
  '🔔': '<i data-lucide="bell"></i>',
  '🔒': '<i data-lucide="lock"></i>',
  '🔌': '<i data-lucide="plug"></i>',
  '🌍': '<i data-lucide="globe"></i>',
  '📍': '<i data-lucide="map-pin"></i>'
};

function processJsFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  for (const [emoji, icon] of Object.entries(emojiMap)) {
    const regex = new RegExp(emoji, 'g');
    content = content.replace(regex, icon);
  }

  // Ensure lucide.createIcons() runs after rendering dynamic content
  // Add it to renderCards, renderLogsTable, etc if they generate innerHTML
  if (content.includes('.innerHTML = html') && !content.includes('lucide.createIcons()')) {
    content = content.replace(/\.innerHTML = (.*?);/g, '.innerHTML = $1; if (window.lucide) lucide.createIcons();');
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Processed ${path.basename(filePath)}`);
}

const files = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'));
files.forEach(f => {
  processJsFile(path.join(jsDir, f));
});
