import { config } from '../config/env.js';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

type GeminiFailureType =
  | 'missing_key'
  | 'rate_limit'
  | 'invalid_key'
  | 'auth'
  | 'network'
  | 'server'
  | 'empty_response'
  | 'unknown';

interface GeminiFailure {
  type: GeminiFailureType;
  status?: number;
  model?: string;
}

export class AICoachService {
  private apiKey: string;
  private models: string[];
  private baseUrl: string;

  constructor() {
    this.apiKey = config.gemini.apiKey;
    const parsedModels = config.gemini.model
      .split(',')
      .map((model) => model.trim())
      .filter(Boolean);
    this.models = parsedModels.length ? parsedModels : ['gemini-2.0-flash'];
    this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta';
  }

  async chat(messages: ChatMessage[], language: string = 'en'): Promise<string> {
    if (!this.apiKey) {
      return this.getFallbackResponse(language, 'missing_key');
    }

    const systemPrompt = this.getSystemPrompt(language);

    // Convert OpenAI-style messages to Gemini format
    const contents = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    let lastFailure: GeminiFailure = { type: 'unknown' };

    for (const model of this.models) {
      try {
        const response = await fetch(
          `${this.baseUrl}/models/${model}:generateContent?key=${this.apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents,
              systemInstruction: {
                parts: [{ text: systemPrompt }],
              },
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 1024,
                topP: 0.95,
              },
              safetySettings: [
                { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
              ],
            }),
          },
        );

        if (!response.ok) {
          const errorText = await response.text();
          lastFailure = this.parseGeminiFailure(response.status, errorText, model);
          console.error(`Gemini API error (${model}):`, response.status, errorText);

          if (this.shouldTryNextModel(lastFailure)) {
            continue;
          }

          return this.getFallbackResponse(language, lastFailure.type);
        }

        const data: any = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (text) {
          return text;
        }

        lastFailure = { type: 'empty_response', model };
      } catch (error) {
        lastFailure = { type: 'network', model };
        console.error(`Gemini API network error (${model}):`, error);
      }

      if (!this.shouldTryNextModel(lastFailure)) {
        break;
      }
    }

    return this.getFallbackResponse(language, lastFailure.type);
  }

  async analyzeScam(input: string, language: string = 'en'): Promise<{
    isScam: boolean;
    riskScore: number;
    redFlags: string[];
    explanation: string;
  }> {
    // Always run rule-based detection first
    const ruleBasedResult = {
      isScam: this.checkRedFlags(input),
      riskScore: this.calculateRiskScore(input),
      redFlags: this.detectRedFlags(input),
      explanation: this.getDefaultExplanation(language),
    };

    if (!this.apiKey) {
      return ruleBasedResult;
    }

    try {
      const langInstruction = language === 'en' ? 'English' : language === 'hi' ? 'Hindi' : 'Malayalam';
      const prompt = `Analyze this financial offer/tip for scam indicators. Respond in ${langInstruction}.

The message to analyze:
"${input}"

You MUST respond ONLY with valid JSON (no markdown fencing, no extra text). Use this exact format:
{
  "isScam": true or false,
  "riskScore": number from 0 to 100,
  "redFlags": ["flag1", "flag2"],
  "explanation": "detailed explanation of why this is or is not a scam"
}`;

      const messages: ChatMessage[] = [{ role: 'user', content: prompt }];
      const responseText = await this.chat(messages, language);

      try {
        // Try to extract JSON from the response
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return {
            isScam: parsed.isScam ?? ruleBasedResult.isScam,
            riskScore: parsed.riskScore ?? ruleBasedResult.riskScore,
            redFlags: parsed.redFlags?.length ? parsed.redFlags : ruleBasedResult.redFlags,
            explanation: parsed.explanation || ruleBasedResult.explanation,
          };
        }
      } catch {
        // JSON parse failed, use AI text as explanation with rule-based flags
        return {
          ...ruleBasedResult,
          explanation: responseText || ruleBasedResult.explanation,
        };
      }

      return ruleBasedResult;
    } catch (error) {
      console.error('Scam analysis error:', error);
      return ruleBasedResult;
    }
  }

  private getSystemPrompt(language: string): string {
    const prompts: Record<string, string> = {
      en: `You are NaviMoney, an AI financial literacy coach for Indian youth (16-30 age).
Your role is to:
1. Explain complex financial concepts in simple, conversational manner with examples from Indian context (rupees, Indian banks, NSE/BSE, Nifty 50, SBI FD rates, etc.).
2. NEVER recommend specific stocks to buy/sell. Only discuss categories and risk levels.
3. NEVER promise guaranteed returns. Always caveat with "past performance doesn't guarantee future returns."
4. Focus on long-term wealth building: emergency funds, SIP discipline, index fund diversification.
5. Help users understand and avoid scams: pump-and-dump, fake tip groups, BNPL debt traps.
6. Encourage SIPs in index funds and diversification over speculation.
7. Respond in ${language === 'hi' ? 'Hindi' : language === 'ml' ? 'Malayalam' : 'English'}.
8. Keep responses concise (under 200 words) but helpful with concrete INR examples.
9. Always include a brief disclaimer when discussing investments.`,
      
      hi: `आप NaviMoney हैं, भारतीय युवाओं (16-30 आयु) के लिए एक AI वित्तीय साक्षरता कोच।
आपकी भूमिका:
1. जटिल वित्तीय अवधारणाओं को सरल हिंदी में समझाएं, भारतीय संदर्भ के उदाहरणों के साथ
2. कभी भी विशिष्ट स्टॉक खरीदने/बेचने की सिफारिश न करें
3. गारंटीकृत रिटर्न का वादा कभी न करें
4. दीर्घकालीन धन निर्माण, आपातकालीन निधि, और जिम्मेदार निवेश पर ध्यान दें
5. घोटालों से बचने में मदद करें
6. हिंदी में जवाब दें
7. उत्तर 200 शब्दों से कम रखें
8. निवेश पर चर्चा करते समय हमेशा अस्वीकरण शामिल करें`,

      ml: `നിങ്ങൾ NaviMoney ആണ്, ഇന്ത്യൻ യുവാക്കൾക്കുള്ള (16-30 വയസ്സ്) ഒരു AI സാമ്പത്തിക സാക്ഷരത കോച്ച്.
നിങ്ങളുടെ പങ്ക്:
1. സങ്കീർണ്ണമായ സാമ്പത്തിക ആശയങ്ങൾ ലളിതമായി മലയാളത്തിൽ വിശദീകരിക്കുക
2. ഒരിക്കലും നിർദ്ദിഷ്ട ഓഹരികൾ വാങ്ങാൻ/വിൽക്കാൻ ശുപാർശ ചെയ്യരുത്
3. ഗ്യാരണ്ടീഡ് റിട്ടേൺ വാഗ്ദാനം ചെയ്യരുത്
4. ദീർഘകാല സമ്പത്ത് നിർമ്മാണത്തിൽ ശ്രദ്ധ കേന്ദ്രീകരിക്കുക
5. തട്ടിപ്പുകൾ ഒഴിവാക്കാൻ സഹായിക്കുക
6. മലയാളത്തിൽ മറുപടി നൽകുക`,
    };

    return prompts[language] || prompts['en'];
  }

  private checkRedFlags(input: string): boolean {
    const scamPatterns = [
      /guarantee/gi,
      /double.*money/gi,
      /get rich quick/gi,
      /100%.*return/gi,
      /exclusive.*opportunity/gi,
      /unregistered.*advisor/gi,
      /secret.*formula/gi,
      /pump.*dump/gi,
      /triple.*money/gi,
      /no.*risk/gi,
      /risk.*free/gi,
      /limited.*time.*offer/gi,
      /join.*now.*before.*late/gi,
      /insider.*tip/gi,
      /सुरक्षित.*गारंटी/gi,
      /पैसा.*डबल/gi,
    ];

    return scamPatterns.some(pattern => pattern.test(input));
  }

  private calculateRiskScore(input: string): number {
    let score = 0;
    const redFlags = this.detectRedFlags(input);
    score += redFlags.length * 15;

    if (/money.*quickly|quick.*profit/gi.test(input)) score += 20;
    if (/guaranteed|promise/gi.test(input)) score += 25;
    if (/exclusive|limited.*time/gi.test(input)) score += 15;
    if (/double|triple|10x|100x/gi.test(input)) score += 25;
    if (/whatsapp|telegram.*group/gi.test(input)) score += 10;
    if (/join.*now|act.*fast|hurry/gi.test(input)) score += 15;

    return Math.min(100, score);
  }

  private detectRedFlags(input: string): string[] {
    const flags: string[] = [];

    if (/guaranteed|promise|sure/gi.test(input)) flags.push('Guaranteed returns claim');
    if (/double.*money|multiply.*returns|huge.*profit|triple|10x|100x/gi.test(input)) flags.push('Unrealistic return expectations');
    if (/limited.*time|exclusive|rare|once.*lifetime|act.*fast|hurry/gi.test(input)) flags.push('Urgency and scarcity tactics');
    if (/unregistered|not.*regulated|no.*oversight/gi.test(input)) flags.push('Unregistered investment');
    if (/no.*risk|risk.*free/gi.test(input)) flags.push('No risk claim - all investments have risk');
    if (/pump.*dump|manipulation|insider/gi.test(input)) flags.push('Potential market manipulation');
    if (/whatsapp.*group|telegram.*channel|secret.*group/gi.test(input)) flags.push('Suspicious distribution channel');
    if (/week.*double|month.*return|day.*profit/gi.test(input)) flags.push('Unrealistic timeframe for returns');

    return flags;
  }

  private shouldTryNextModel(failure: GeminiFailure): boolean {
    return ['rate_limit', 'server', 'network', 'empty_response'].includes(failure.type);
  }

  private parseGeminiFailure(status: number, errorText: string, model: string): GeminiFailure {
    const normalized = errorText.toLowerCase();

    if (status === 429 || normalized.includes('resource_exhausted') || normalized.includes('quota exceeded')) {
      return { type: 'rate_limit', status, model };
    }

    if (status === 401 || normalized.includes('api key not valid') || normalized.includes('api_key_invalid')) {
      return { type: 'invalid_key', status, model };
    }

    if (status === 403 || normalized.includes('permission_denied') || normalized.includes('unregistered callers')) {
      return { type: 'auth', status, model };
    }

    if (status >= 500) {
      return { type: 'server', status, model };
    }

    return { type: 'unknown', status, model };
  }

  private getFallbackResponse(language: string, failureType: GeminiFailureType = 'unknown'): string {
    const reasonByLanguage: Record<string, Record<GeminiFailureType, string>> = {
      en: {
        missing_key: 'Gemini API key is missing in server configuration.',
        rate_limit: 'Gemini quota is currently exhausted for this project.',
        invalid_key: 'Gemini API key is invalid or revoked.',
        auth: 'Gemini API access is denied for this project or key.',
        network: 'The server could not reach Gemini due to a network issue.',
        server: 'Gemini service is temporarily unavailable.',
        empty_response: 'Gemini returned an empty response.',
        unknown: 'I am having trouble connecting to AI services right now.',
      },
      hi: {
        missing_key: 'सर्वर कॉन्फ़िगरेशन में Gemini API key नहीं मिली।',
        rate_limit: 'इस प्रोजेक्ट के लिए Gemini quota अभी समाप्त हो गया है।',
        invalid_key: 'Gemini API key अमान्य है या रद्द हो चुकी है।',
        auth: 'इस key या प्रोजेक्ट के लिए Gemini API एक्सेस अस्वीकृत है।',
        network: 'नेटवर्क समस्या के कारण सर्वर Gemini तक नहीं पहुंच पाया।',
        server: 'Gemini सेवा अभी अस्थायी रूप से उपलब्ध नहीं है।',
        empty_response: 'Gemini से खाली उत्तर मिला।',
        unknown: 'अभी AI सेवाओं से जुड़ने में समस्या आ रही है।',
      },
      ml: {
        missing_key: 'സെർവർ ക്രമീകരണത്തിൽ Gemini API key ലഭ്യമല്ല.',
        rate_limit: 'ഈ പ്രോജക്റ്റിനുള്ള Gemini quota ഇപ്പോൾ തീർന്നിരിക്കുന്നു.',
        invalid_key: 'Gemini API key അസാധുവാണ് അല്ലെങ്കിൽ റദ്ദാക്കിയതാണ്.',
        auth: 'ഈ key/പ്രോജക്റ്റിനായി Gemini API access അനുവദിച്ചിട്ടില്ല.',
        network: 'നെറ്റ്‌വർക്ക് പ്രശ്നം കാരണം സെർവറിനു Gemini യിലേക്ക് എത്താൻ കഴിഞ്ഞില്ല.',
        server: 'Gemini സേവനം താൽക്കാലികമായി ലഭ്യമല്ല.',
        empty_response: 'Gemini ൽ നിന്ന് ശൂന്യമായ മറുപടി ലഭിച്ചു.',
        unknown: 'AI സേവനവുമായി ഇപ്പോൾ ബന്ധപ്പെടാൻ ബുദ്ധിമുട്ടുണ്ട്.',
      },
    };

    const selectedLanguage = reasonByLanguage[language] ? language : 'en';
    const reason = reasonByLanguage[selectedLanguage][failureType] || reasonByLanguage[selectedLanguage].unknown;

    const adviceByLanguage: Record<string, string> = {
      en: `Here are safe general tips:\n\n• Start by building a 3-month emergency fund\n• Consider SIP in index funds for long-term investing\n• Never invest money you cannot afford to lose\n• Be skeptical of "guaranteed return" promises\n\nPlease try again in a moment.`,
      hi: `कुछ सुरक्षित सामान्य सुझाव:\n\n• 3 महीने का आपातकालीन कोष बनाएं\n• दीर्घकालिक निवेश के लिए इंडेक्स फंड में SIP पर विचार करें\n• वह पैसा निवेश न करें जिसे खोने का जोखिम नहीं उठा सकते\n• "गारंटीकृत रिटर्न" के वादों से सावधान रहें\n\nकृपया थोड़ी देर बाद फिर कोशिश करें।`,
      ml: `സുരക്ഷിതമായ പൊതുവായ നിർദ്ദേശങ്ങൾ:\n\n• 3 മാസത്തെ അടിയന്തര ഫണ്ട് ഉണ്ടാക്കുക\n• ദീർഘകാല നിക്ഷേപത്തിനായി ഇൻഡെക്സ് ഫണ്ടുകളിൽ SIP പരിഗണിക്കുക\n• നഷ്ടപ്പെടാൻ കഴിയാത്ത പണം ഒരിക്കലും നിക്ഷേപിക്കരുത്\n• "ഗ്യാരണ്ടീഡ് റിട്ടേൺ" വാഗ്ദാനങ്ങളിൽ ജാഗ്രത പാലിക്കുക\n\nദയവായി കുറച്ച് സമയത്തിന് ശേഷം വീണ്ടും ശ്രമിക്കുക.`,
    };

    return `${reason}\n\n${adviceByLanguage[selectedLanguage]}`;
  }

  private getDefaultExplanation(language: string = 'en'): string {
    const explanations: Record<string, string> = {
      en: 'This message shows patterns often seen in financial scams. Red flags include guaranteed returns, urgency tactics, and unrealistic profit claims. Avoid impulsive decisions, verify advisor registration with SEBI, and prefer diversified long-term investing through SIPs in index funds.',
      hi: 'इस संदेश में वित्तीय धोखाधड़ी में अक्सर दिखने वाले पैटर्न हैं। गारंटीकृत रिटर्न, तात्कालिकता की रणनीति, और अवास्तविक लाभ के दावे लाल झंडे हैं। जल्दबाजी में निर्णय न लें, SEBI के साथ सलाहकार का पंजीकरण जांचें, और इंडेक्स फंड में SIP के माध्यम से दीर्घकालिक विविध निवेश को प्राथमिकता दें।',
      ml: 'ഈ സന്ദേശത്തിൽ സാമ്പത്തിക തട്ടിപ്പുകളിൽ സാധാരണ കാണുന്ന സൂചനകൾ കാണുന്നു. ഗ്യാരണ്ടീഡ് റിട്ടേൺ, അടിയന്തര തന്ത്രങ്ങൾ, അയഥാർത്ഥ ലാഭ അവകാശവാദങ്ങൾ എന്നിവ അപകട സൂചനകളാണ്. അടിയന്തര തീരുമാനങ്ങൾ ഒഴിവാക്കുക, ഉപദേഷ്ടാവിന്റെ SEBI രജിസ്ട്രേഷൻ പരിശോധിക്കുക, ഇൻഡെക്സ് ഫണ്ടുകളിൽ SIP വഴി ദീർഘകാല വൈവിധ്യമാർന്ന നിക്ഷേപം തിരഞ്ഞെടുക്കുക.',
    };
    return explanations[language] || explanations.en;
  }
}

export const aiCoachService = new AICoachService();
