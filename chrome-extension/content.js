// Content script to detect potentially scamming content on pages
const SCAM_PATTERNS = [
  /guaranteed.*return/gi,
  /double.*money/gi,
  /100%.*profit/gi,
  /exclusive.*opportunity/gi,
  /get rich quick/gi,
];

function scanPageContent() {
  let foundScamIndicators = false;
  
  // Check all text on the page
  const bodyText = document.body.innerText;
  
  for (const pattern of SCAM_PATTERNS) {
    if (pattern.test(bodyText)) {
      foundScamIndicators = true;
      break;
    }
  }
  
  if (foundScamIndicators) {
    // Show warning banner
    const banner = document.createElement('div');
    banner.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: linear-gradient(135deg, #ff6b6b, #ee5a6f);
      color: white;
      padding: 12px;
      font-size: 14px;
      font-weight: 600;
      z-index: 999999;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    `;
    banner.innerHTML = `
      <span>⚠️</span>
      <span>This page contains suspicious financial offers. Use NaviMoney Scam Detector to analyze them.</span>
      <button id="openDetector" style="
        margin-left: auto;
        background: white;
        color: #ff6b6b;
        border: none;
        padding: 6px 12px;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 600;
        font-size: 12px;
      ">Check Here</button>
    `;
    
    document.body.insertBefore(banner, document.body.firstChild);
    
    document.getElementById('openDetector').addEventListener('click', () => {
      chrome.runtime.sendMessage({ action: 'openPopup' });
    });
  }
}

// Scan on page load
scanPageContent();

// Also scan dynamically added content
const observer = new MutationObserver(scanPageContent);
observer.observe(document.body, { childList: true, subtree: true });
