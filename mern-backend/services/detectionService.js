const highRiskKeywords = [
  "free money", "urgent", "click now", "limited offer", 
  "lottery", "win cash", "password", "bank details", "act now"
];

const mediumRiskKeywords = [
  "offer", "bonus", "reward", "exclusive", "guarantee", "investment", "crypto"
];

const safeKeywords = [
  "official", "gov.in", "verified", "authentic", "secure"
];

const suspiciousDomains = [
  'bit.ly', 'tinyurl.com', 'goo.gl', 'ngrok.io', 
  'freemoney.com', 'scam.net', 'earn-now.com'
];

exports.analyzeInput = (input, type) => {
  let score = 0;
  let reasons = [];
  const lowerInput = input.toLowerCase();

  // 1. Keyword Analysis
  highRiskKeywords.forEach(kw => {
    if (lowerInput.includes(kw)) {
      score += 30;
      reasons.push(`High risk keyword detected: "${kw}"`);
    }
  });

  mediumRiskKeywords.forEach(kw => {
    if (lowerInput.includes(kw)) {
      score += 15;
      reasons.push(`Medium risk keyword detected: "${kw}"`);
    }
  });

  safeKeywords.forEach(kw => {
    if (lowerInput.includes(kw)) {
      score -= 10;
      reasons.push(`Safe indicator detected: "${kw}"`);
    }
  });

  // 2. Formatting & Pattern Analysis
  if (/[A-Z]{5,}/.test(input)) {
    score += 15;
    reasons.push("Excessive capitalization (shouting)");
  }

  if (/[!]{3,}/.test(input)) {
    score += 10;
    reasons.push("Excessive use of exclamation marks");
  }

  // 3. Type-Specific Analysis
  if (type === 'url') {
    try {
      const parsedUrl = new URL(input.startsWith('http') ? input : `http://${input}`);
      const domain = parsedUrl.hostname.replace('www.', '');
      
      if (suspiciousDomains.some(d => domain.includes(d))) {
        score += 30;
        reasons.push(`Suspicious or known scam domain: "${domain}"`);
      }

      // Shorteners are often high risk
      if (domain.length < 8 && !domain.includes('gov')) {
         score += 25;
         reasons.push("Domain looks like a shortened link or is unusually short");
      }

      if (domain.split('.').length > 3) {
        score += 20;
        reasons.push("Too many subdomains (potential spoofing)");
      }

      if (parsedUrl.protocol === 'http:') {
        score += 15;
        reasons.push("Unsecure HTTP protocol");
      }

      if (/\d{4,}/.test(domain)) {
        score += 20;
        reasons.push("Domain contains an excessive amount of numbers");
      }
    } catch (err) {
      score += 50;
      reasons.push("Invalid or malformed URL structure");
    }
  } else if (type === 'job') {
    if (lowerInput.includes('pay upfront') || lowerInput.includes('deposit')) {
       score += 40;
       reasons.push("Requires upfront payment or deposit (Huge red flag for jobs)");
    }
    if (lowerInput.includes('no experience required') && lowerInput.includes('high salary')) {
       score += 25;
       reasons.push("Promises high salary with no experience");
    }
  } else if (type === 'scheme') {
     if (!lowerInput.includes('gov.in') && !lowerInput.includes('official')) {
        score += 20;
        reasons.push("Scheme does not mention official government domains");
     }
     if (lowerInput.includes('whatsapp') || lowerInput.includes('telegram')) {
        score += 30;
        reasons.push("Directs to unofficial communication channels (WhatsApp/Telegram)");
     }
  }

  // Normalize score
  score = Math.max(0, Math.min(score, 100));

  let result = 'GENUINE';
  let confidence = 100 - score;
  let summary = "This input appears safe and contains no significant risk indicators.";

  if (score >= 65) {
    result = 'FAKE';
    confidence = score; // If score is 85, we are 85% confident it's fake
    summary = "This is highly likely to be a scam. It contains multiple severe risk factors commonly used in fraud campaigns.";
  } else if (score >= 30) {
    result = 'SUSPICIOUS';
    confidence = Math.max(50, score);
    summary = "This input is suspicious. Proceed with extreme caution and verify the source before taking any action.";
  } else {
    // Keep it GENUINE
    if (score === 0) {
       reasons.push("No suspicious patterns detected.");
    }
  }

  return {
    result,
    score,
    confidence,
    reasons,
    summary
  };
};
