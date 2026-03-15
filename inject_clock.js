const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, 'public');

const oldClockScript = `// Topbar clock
function updateClock() {
  const el = document.getElementById('topbar-time');
  if (el) el.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
updateClock(); setInterval(updateClock, 30000);`;

const newClockScript = `// Topbar clock with Region Timezone and Flags
const regionToTimezoneMap = {
  'UN': { tz: Intl.DateTimeFormat().resolvedOptions().timeZone, flag: '🌍' }, // Local User Timezone
  'US': { tz: 'America/New_York', flag: '🇺🇸' },
  'CA': { tz: 'America/Toronto', flag: '🇨🇦' },
  'GB': { tz: 'Europe/London', flag: '🇬🇧' },
  'DE': { tz: 'Europe/Berlin', flag: '🇩🇪' },
  'FR': { tz: 'Europe/Paris', flag: '🇫🇷' },
  'IN': { tz: 'Asia/Kolkata', flag: '🇮🇳' },
  'JP': { tz: 'Asia/Tokyo', flag: '🇯🇵' },
  'SG': { tz: 'Asia/Singapore', flag: '🇸🇬' },
  'AU': { tz: 'Australia/Sydney', flag: '🇦🇺' },
  'BR': { tz: 'America/Sao_Paulo', flag: '🇧🇷' },
  'ZA': { tz: 'Africa/Johannesburg', flag: '🇿🇦' }
};

function updateClock() {
  const el = document.getElementById('topbar-time');
  if (!el) return;

  const userCountryCode = localStorage.getItem('countryCode') || 'UN';
  const regionConfig = regionToTimezoneMap[userCountryCode] || regionToTimezoneMap['UN'];
  
  try {
    const timeString = new Date().toLocaleTimeString([], { 
        timeZone: regionConfig.tz, 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    el.innerHTML = \`<span style="margin-right:0.4rem; font-size:1.1rem;">\${regionConfig.flag}</span> \${timeString}\`;
  } catch (e) {
    // Fallback if timezone string is invalid
    el.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
}
updateClock(); 
setInterval(updateClock, 1000); // Now running every 1 second`;


function processHtmlFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace old script block
  if (content.includes('setInterval(updateClock, 30000);')) {
    content = content.replace(oldClockScript, newClockScript);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Replaced clock in ${path.basename(filePath)}`);
  }
}

const files = fs.readdirSync(publicDir).filter(f => f.endsWith('.html') && f !== 'index.html');
files.forEach(f => {
  processHtmlFile(path.join(publicDir, f));
});
