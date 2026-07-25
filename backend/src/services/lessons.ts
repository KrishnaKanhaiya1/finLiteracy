import { Database } from '../database/index.js';

export class LessonService {
  async getLessons(language: string = 'en', category?: string) {
    let query = `
      SELECT l.*
      FROM lessons l
      WHERE l.language = $1
      AND EXISTS (
        SELECT 1 FROM quiz_questions q WHERE q.lesson_id = l.id
      )`;
    const params: any[] = [language];

    if (category) {
      query += ' AND l.category = $2';
      params.push(category);
    }

    query += ' ORDER BY l.order_number NULLS LAST, l.created_at ASC';
    const result = await Database.query(query, params);
    return result.rows;
  }

  async getLesson(lessonId: string) {
    return Database.queryOne(
      'SELECT * FROM lessons WHERE id = $1',
      [lessonId]
    );
  }

  async getLessonQuestions(lessonId: string) {
    const result = await Database.query(
      'SELECT * FROM quiz_questions WHERE lesson_id = $1',
      [lessonId]
    );
    return result.rows;
  }

  async recordLessonProgress(userId: string, lessonId: string, quizScore?: number) {
    const existingProgress = await Database.queryOne(
      'SELECT * FROM lesson_progress WHERE user_id = $1 AND lesson_id = $2',
      [userId, lessonId]
    );

    const xpEarned = quizScore ? Math.floor(quizScore / 10) : 10;

    if (existingProgress) {
      return Database.query(
        `UPDATE lesson_progress
         SET completed = true, quiz_score = $1, xp_earned = $2, completed_at = CURRENT_TIMESTAMP
         WHERE user_id = $3 AND lesson_id = $4`,
        [quizScore || 0, xpEarned, userId, lessonId]
      );
    } else {
      return Database.create('lesson_progress', {
        user_id: userId,
        lesson_id: lessonId,
        completed: true,
        quiz_score: quizScore || 0,
        xp_earned: xpEarned,
        completed_at: new Date(),
      });
    }
  }

  async getRecommendedLessons(userId: string, limit: number = 5) {
    const result = await Database.query(
      `SELECT l.* FROM lessons l
       LEFT JOIN lesson_progress lp ON l.id = lp.lesson_id AND lp.user_id = $1
       WHERE lp.id IS NULL
       ORDER BY l.order_number ASC
       LIMIT $2`,
      [userId, limit]
    );
    return result.rows;
  }

  async getUserLessonStats(userId: string) {
    const result = await Database.queryOne(
      `SELECT 
         COUNT(DISTINCT lesson_id) as total_completed,
         COALESCE(SUM(xp_earned), 0) as total_xp,
         COALESCE(AVG(quiz_score), 0) as average_score
       FROM lesson_progress
       WHERE user_id = $1 AND completed = true`,
      [userId]
    );
    return result;
  }
}

export const lessonService = new LessonService();
