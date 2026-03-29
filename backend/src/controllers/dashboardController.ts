import { Request, Response } from 'express';
import { Database } from '../database/index.js';

export class DashboardController {
  async getUserDashboard(req: Request, res: Response) {
    const userId = req.user!.userId;

    // Get user
    const user = await Database.findById('users', userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    // Get risk profile
    const riskProfile = await Database.queryOne(
      'SELECT * FROM risk_profiles WHERE user_id = $1',
      [userId]
    );

    // Get lesson stats
    const lessonStats = await Database.queryOne(
      `SELECT 
         COUNT(DISTINCT lesson_id) as total_completed,
         COALESCE(SUM(xp_earned), 0) as total_xp,
         COALESCE(AVG(quiz_score), 0) as average_score
       FROM lesson_progress
       WHERE user_id = $1 AND completed = true`,
      [userId]
    );

    // Get recent conversations
    const conversations = await Database.query(
      `SELECT m.role, m.content, m.created_at
       FROM messages m
       JOIN conversations c ON m.conversation_id = c.id
       WHERE c.user_id = $1
       ORDER BY m.created_at DESC
       LIMIT 5`,
      [userId]
    );

    // Get recommended actions
    const riskLevel = riskProfile?.risk_category || 'Moderate';
    let recommendedActions: string[] = [];

    if ((lessonStats?.total_completed || 0) < 5) {
      recommendedActions.push('Complete 5 micro-lessons to build foundation');
    }
    if (!riskProfile) {
      recommendedActions.push('Complete risk profile assessment');
    }
    if (riskLevel === 'Conservative') {
      recommendedActions.push('Prioritize emergency fund and low-risk instruments first');
    } else {
      recommendedActions.push('Set up a monthly SIP in diversified index funds');
    }
    recommendedActions.push('Review your spending against budget');

    // Get health score
    const healthScore = await Database.queryOne(
      `SELECT * FROM health_scores WHERE user_id = $1
       ORDER BY calculated_at DESC LIMIT 1`,
      [userId]
    );

    return res.json({
      success: true,
      dashboard: {
        user: {
          name: user.name,
          email: user.email,
        },
        riskProfile,
        lessonStats: {
          total_completed: Number(lessonStats?.total_completed || 0),
          total_xp: Number(lessonStats?.total_xp || 0),
          average_score: Number(lessonStats?.average_score || 0),
        },
        healthScore: healthScore || {
          score: 0,
          spending_habits_score: 0,
          saving_consistency_score: 0,
          risk_management_score: 0,
        },
        recentActivity: conversations.rows,
        recommendedActions: recommendedActions.slice(0, 3),
      },
    });
  }

  async getAdminDashboard(req: Request, res: Response) {
    // User statistics
    const userStats = await Database.queryOne(
      `SELECT
         COUNT(*) as total_users,
         COUNT(CASE WHEN is_admin = true THEN 1 END) as admin_count,
         COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END) as new_users_week
       FROM users`
    );

    // Lesson statistics
    const lessonStats = await Database.queryOne(
      `SELECT
         COUNT(DISTINCT lesson_id) as total_lessons,
         COUNT(*) as total_completions,
         AVG(quiz_score) as average_score
       FROM lesson_progress WHERE completed = true`
    );

    // Risk distribution
    const riskDistribution = await Database.query(
      `SELECT risk_category, COUNT(*) as count
       FROM risk_profiles
       GROUP BY risk_category`
    );

    // Scam reports
    const scamReports = await Database.query(
      `SELECT COUNT(*) as total, COUNT(CASE WHEN is_scam = true THEN 1 END) as detected
       FROM scam_reports`
    );

    // Top lessons
    const topLessons = await Database.query(
      `SELECT l.title, COUNT(*) as completion_count
       FROM lesson_progress lp
       JOIN lessons l ON lp.lesson_id = l.id
       WHERE lp.completed = true
       GROUP BY l.id, l.title
       ORDER BY completion_count DESC
       LIMIT 5`
    );

    return res.json({
      success: true,
      analytics: {
        userStats: {
          total_users: Number(userStats?.total_users || 0),
          admin_count: Number(userStats?.admin_count || 0),
          new_users_week: Number(userStats?.new_users_week || 0),
        },
        lessonStats: {
          total_lessons: Number(lessonStats?.total_lessons || 0),
          total_completions: Number(lessonStats?.total_completions || 0),
          average_score: Number(lessonStats?.average_score || 0),
        },
        riskDistribution: riskDistribution.rows,
        scamReports: {
          total: Number(scamReports.rows[0]?.total || 0),
          detected: Number(scamReports.rows[0]?.detected || 0),
        },
        topLessons: topLessons.rows,
      },
    });
  }
}

export const dashboardController = new DashboardController();
