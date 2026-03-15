const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, 'public');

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
  '+': '<i data-lucide="plus"></i>'
};

function processHtmlFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace Inter font with Outfit
  content = content.replace(
    /family=Inter:wght@300;400;500;600;700;800/g,
    'family=Outfit:wght@300;400;500;600;700;800'
  );

  // Add Lucide script before </body> if not present
  if (!content.includes('unpkg.com/lucide')) {
    content = content.replace(
      '</body>',
      `<script src="https://unpkg.com/lucide@latest"></script>\n<script>lucide.createIcons();</script>\n</body>`
    );
  }

  // Replace Emojis carefully
  for (const [emoji, icon] of Object.entries(emojiMap)) {
    if (emoji === '+') {
      content = content.replace(/<span class="btn-icon">\+<\/span>/g, `<span class="btn-icon">${icon}</span>`);
    } else if (emoji === '←') {
      content = content.replace(/← Back/g, `${icon} Back`);
    } else if (emoji === '🚪') {
      content = content.replace(/🚪 Logout/g, `${icon} Logout`);
    } else {
      const regex = new RegExp(emoji, 'g');
      content = content.replace(regex, icon);
    }
  }

  // Some extra specific replacements for <span> tags that contained emojis
  // Emojis might have been matched but we should make sure the styling works.
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Processed ${path.basename(filePath)}`);
}

const files = fs.readdirSync(publicDir).filter(f => f.endsWith('.html'));
files.forEach(f => {
  processHtmlFile(path.join(publicDir, f));
});
