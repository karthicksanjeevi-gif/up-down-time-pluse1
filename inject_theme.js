const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, 'public');

function processHtmlFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Add the theme.js script tag right before the style.css link, if it doesn't already exist
  if (!content.includes('src="/js/theme.js"')) {
    content = content.replace(
      '<link rel="stylesheet" href="/css/style.css" />',
      '<script src="/js/theme.js"></script>\n  <link rel="stylesheet" href="/css/style.css" />'
    );
    
    // Some lines use relative path or different spacing
    content = content.replace(
      '<link rel="stylesheet" href="css/style.css" />',
      '<script src="/js/theme.js"></script>\n  <link rel="stylesheet" href="css/style.css" />'
    );

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Injected theme.js into ${path.basename(filePath)}`);
  }
}

const files = fs.readdirSync(publicDir).filter(f => f.endsWith('.html'));
files.forEach(f => {
  processHtmlFile(path.join(publicDir, f));
});
