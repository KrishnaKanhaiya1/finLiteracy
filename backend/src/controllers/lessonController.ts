import { Request, Response } from 'express';
import { lessonService } from '../services/lessons.js';
import { validate, lessonProgressSchema } from '../utils/validators.js';
import { Database } from '../database/index.js';

export class LessonController {
  async getLessons(req: Request, res: Response) {
    const language = req.query.language as string || 'en';
    const category = req.query.category as string;

    const lessons = await lessonService.getLessons(language, category);

    return res.json({
      success: true,
      lessons,
    });
  }

  async getLesson(req: Request, res: Response) {
    const { lessonId } = req.params;
    const lesson = await lessonService.getLesson(lessonId);

    if (!lesson) {
      return res.status(404).json({
        success: false,
        error: 'Lesson not found',
      });
    }

    const questions = await lessonService.getLessonQuestions(lessonId);

    return res.json({
      success: true,
      lesson,
      questions,
    });
  }

  async completeLesson(req: Request, res: Response) {
    const { lessonId } = req.params;
    const userId = req.user!.userId;
    const data = validate(lessonProgressSchema, req.body);

    await lessonService.recordLessonProgress(userId, lessonId, data.quiz_score);

    // Award badge if perfect score
    if (data.quiz_score === 100) {
      await Database.create('achievements', {
        user_id: userId,
        badge_type: 'perfect_score',
        badge_name: 'Perfect Score!',
      });
    }

    const stats = await lessonService.getUserLessonStats(userId);

    return res.json({
      success: true,
      message: 'Lesson completed successfully',
      stats,
    });
  }

  async getRecommendedLessons(req: Request, res: Response) {
    const userId = req.user!.userId;
    const lessons = await lessonService.getRecommendedLessons(userId);

    return res.json({
      success: true,
      lessons,
    });
  }

  async getProgress(req: Request, res: Response) {
    const userId = req.user!.userId;
    const stats = await lessonService.getUserLessonStats(userId);

    return res.json({
      success: true,
      stats,
    });
  }
}

export const lessonController = new LessonController();
