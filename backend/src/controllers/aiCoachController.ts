import { Request, Response } from 'express';
import { aiCoachService } from '../services/aiCoach.js';
import { Database } from '../database/index.js';
import { validate, messageSchema, scamReportSchema, riskProfileSchema } from '../utils/validators.js';
import { riskScoringService } from '../services/riskScoring.js';

export class AICoachController {
  async chat(req: Request, res: Response) {
    const data = validate(messageSchema, req.body);
    const userId = req.user!.userId;
    const language = data.language || 'en';

    try {
      // Get or create conversation
      let conversation = await Database.queryOne(
        'SELECT * FROM conversations WHERE user_id = $1 ORDER BY updated_at DESC LIMIT 1',
        [userId]
      );

      if (!conversation) {
        conversation = await Database.create('conversations', {
          user_id: userId,
          conversation_type: 'general',
        });
      }

      // Get conversation history
      const messages = await Database.query(
        'SELECT role, content FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC LIMIT 10',
        [conversation.id]
      );

      // Save user message
      await Database.create('messages', {
        conversation_id: conversation.id,
        role: 'user',
        content: data.content,
        language,
      });

      // Get AI response
      const aiResponse = await aiCoachService.chat(
        messages.rows.map((m: any) => ({
          role: m.role || 'user',
          content: m.content,
        })).concat([
          {
            role: 'user' as const,
            content: data.content,
          },
        ]),
        language
      );

      // Save AI response
      await Database.create('messages', {
        conversation_id: conversation.id,
        role: 'assistant',
        content: aiResponse,
        language,
      });

      return res.json({
        success: true,
        response: aiResponse,
        conversationId: conversation.id,
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error.message || 'Failed to process chat',
      });
    }
  }

  async analyzeScam(req: Request, res: Response) {
    const data = validate(scamReportSchema, req.body);
    const userId = req.user?.userId;

    try {
      const language = req.body.language || 'en';
      const analysis = await aiCoachService.analyzeScam(data.text_input, language);

      let reportId: string | null = null;
      if (userId) {
        const report = await Database.create('scam_reports', {
          user_id: userId,
          text_input: data.text_input,
          risk_score: analysis.riskScore,
          red_flags: analysis.redFlags,
          analysis: analysis.explanation,
          is_scam: analysis.isScam,
        });
        reportId = report.id;
      }

      return res.json({
        success: true,
        analysis,
        reportId,
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error.message || 'Failed to analyze content',
      });
    }
  }

  async getRiskProfile(req: Request, res: Response) {
    const userId = req.user!.userId;

    const riskProfile = await Database.queryOne(
      'SELECT * FROM risk_profiles WHERE user_id = $1',
      [userId]
    );

    if (!riskProfile) {
      return res.status(404).json({
        success: false,
        error: 'Risk profile not found. Please complete onboarding.',
      });
    }

    return res.json({
      success: true,
      riskProfile,
    });
  }

  async updateRiskProfile(req: Request, res: Response) {
    const userId = req.user!.userId;
    const data = validate(riskProfileSchema, req.body);

    const normalized = {
      ageGroup: data.ageGroup || req.body.ageGroup || '21-25',
      incomeRange: data.incomeRange || data.income_range || req.body.incomeRange || '< 3L',
      savingsHabit: data.savingsHabit || data.savings_habit || req.body.savingsHabit || 'occasional',
      investmentGoal: data.investmentGoal || data.investment_goal || req.body.investmentGoal || '',
      riskAppetite: data.riskAppetite || data.risk_appetite || req.body.riskAppetite || 5,
    };

    const result = await riskScoringService.calculateRiskScore(userId, {
      ageGroup: normalized.ageGroup,
      incomeRange: normalized.incomeRange,
      savingsHabit: normalized.savingsHabit,
      investmentGoal: normalized.investmentGoal,
      riskAppetite: normalized.riskAppetite,
    });

    return res.json({
      success: true,
      riskProfile: result,
    });
  }
}

export const aiCoachController = new AICoachController();
