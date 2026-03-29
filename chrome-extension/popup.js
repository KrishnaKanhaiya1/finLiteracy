document.addEventListener('DOMContentLoaded', () => {
  const analyzeBtn = document.getElementById('analyze');
  const input = document.getElementById('input');
  const resultDiv = document.getElementById('result');
  
  analyzeBtn.addEventListener('click', async () => {
    const text = input.value.trim();
    if (!text) {
      alert('Please paste some text to analyze');
      return;
    }

    analyzeBtn.disabled = true;
    analyzeBtn.textContent = 'Analyzing...';

    try {
      const token = await getToken();
      const headers = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch('http://localhost:5000/api/public/analyze-scam', {
        method: 'POST',
        headers,
        body: JSON.stringify({ text_input: text }),
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.analysis) {
        displayResult(data.analysis);
      } else {
        displayResult(performLocalAnalysis(text));
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      // Fallback to rule-based analysis
      const result = performLocalAnalysis(text);
      displayResult(result);
    } finally {
      analyzeBtn.disabled = false;
      analyzeBtn.textContent = 'Analyze';
    }
  });

  document.getElementById('openApp').addEventListener('click', () => {
    chrome.tabs.create({ url: 'http://localhost:3000' });
  });

  function displayResult(analysis) {
    document.getElementById('resultTitle').textContent = 
      analysis.isScam ? '⚠️ High Risk - Likely Scam' : '✅ Appears Safe';
    
    document.getElementById('resultScore').textContent = 
      `Risk Score: ${analysis.riskScore}/100`;
    
    const flagsHtml = analysis.redFlags && analysis.redFlags.length > 0
      ? `<strong>Red Flags:</strong><ul>${analysis.redFlags.map(f => `<li>${f}</li>`).join('')}</ul>`
      : '';
    document.getElementById('resultFlags').innerHTML = flagsHtml;
    
    document.getElementById('resultExplanation').innerHTML = 
      `<div style="font-size: 12px; margin-top: 8px;">${analysis.explanation}</div>`;
    
    resultDiv.className = `result show ${analysis.isScam ? 'scam' : 'safe'}`;
  }

  function performLocalAnalysis(text) {
    let score = 0;
    const redFlags = [];
    
    // Rule-based detection
    if (/guarantee|promised|sure profit/i.test(text)) {
      score += 25;
      redFlags.push('Guaranteed returns claim');
    }
    if (/double.*money|multiply|huge.*profit|100%/i.test(text)) {
      score += 25;
      redFlags.push('Unrealistic return expectations');
    }
    if (/limited.*time|exclusive|rare|act.*now/i.test(text)) {
      score += 15;
      redFlags.push('Urgency and scarcity tactics');
    }
    if (/unregistered|not.*regulated|no.*sebi/i.test(text)) {
      score += 25;
      redFlags.push('Unregistered investment');
    }
    if (/no.*risk|risk.*free/i.test(text)) {
      score += 20;
      redFlags.push('No-risk claim (all investments have risk)');
    }
    if (/pump|dump|manipulation|insider/i.test(text)) {
      score += 30;
      redFlags.push('Potential market manipulation');
    }
    
    return {
      isScam: score > 50,
      riskScore: Math.min(100, score),
      redFlags,
      explanation: score > 50 
        ? 'This offer contains multiple red flags typical of financial scams. Always be cautious and verify investments with registered advisors.'
        : 'This offer seems relatively safe, but always do your own research before investing.',
    };
  }

  async function getToken() {
    return new Promise((resolve) => {
      chrome.storage.sync.get(['token'], (result) => {
        resolve(result.token || '');
      });
    });
  }
});
