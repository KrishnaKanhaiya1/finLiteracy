import { Router, Request, Response } from 'express';
import { authController } from '../controllers/authController.js';
import { aiCoachController } from '../controllers/aiCoachController.js';
import { lessonController } from '../controllers/lessonController.js';
import { simulatorController } from '../controllers/simulatorController.js';
import { dashboardController } from '../controllers/dashboardController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const router = Router();

// Public routes
router.post('/api/auth/register', asyncHandler(authController.register.bind(authController)));
router.post('/api/auth/login', asyncHandler(authController.login.bind(authController)));

// Protected routes
router.get('/api/auth/profile', authMiddleware, asyncHandler(authController.getProfile.bind(authController)));
router.put('/api/auth/profile', authMiddleware, asyncHandler(authController.updateProfile.bind(authController)));

// AI Coach routes
router.post('/api/coach/chat', authMiddleware, asyncHandler(aiCoachController.chat.bind(aiCoachController)));
router.post('/api/coach/analyze-scam', authMiddleware, asyncHandler(aiCoachController.analyzeScam.bind(aiCoachController)));
router.post('/api/public/analyze-scam', asyncHandler(aiCoachController.analyzeScam.bind(aiCoachController)));
router.get('/api/coach/risk-profile', authMiddleware, asyncHandler(aiCoachController.getRiskProfile.bind(aiCoachController)));
router.put('/api/coach/risk-profile', authMiddleware, asyncHandler(aiCoachController.updateRiskProfile.bind(aiCoachController)));

// Lesson routes
router.get('/api/lessons', authMiddleware, asyncHandler(lessonController.getLessons.bind(lessonController)));
router.get('/api/lessons/:lessonId', authMiddleware, asyncHandler(lessonController.getLesson.bind(lessonController)));
router.post('/api/lessons/:lessonId/complete', authMiddleware, asyncHandler(lessonController.completeLesson.bind(lessonController)));
router.get('/api/lessons/recommended/list', authMiddleware, asyncHandler(lessonController.getRecommendedLessons.bind(lessonController)));
router.get('/api/lessons/progress/stats', authMiddleware, asyncHandler(lessonController.getProgress.bind(lessonController)));

// Simulator routes
router.post('/api/simulator/sip', authMiddleware, asyncHandler(simulatorController.simulateSIP.bind(simulatorController)));
router.post('/api/simulator/compare', authMiddleware, asyncHandler(simulatorController.compareProducts.bind(simulatorController)));
router.post('/api/simulator/interest', authMiddleware, asyncHandler(simulatorController.calculateInterest.bind(simulatorController)));

import { transactionController } from '../controllers/transactionController.js';

// Transactions / Behavioral Nudges
router.post('/api/transactions/simulate', authMiddleware, asyncHandler(transactionController.simulateTransaction.bind(transactionController)));
router.get('/api/transactions/nudges/stream', authMiddleware, transactionController.streamNudges.bind(transactionController));

// Dashboard routes
router.get('/api/dashboard/user', authMiddleware, asyncHandler(dashboardController.getUserDashboard.bind(dashboardController)));
router.get('/api/dashboard/admin', authMiddleware, adminMiddleware, asyncHandler(dashboardController.getAdminDashboard.bind(dashboardController)));
// Mock Admin Heatmap endpoint
router.get('/api/admin/heatmap', authMiddleware, adminMiddleware, (req, res) => {
  res.json({
    success: true,
    data: [
      { id: "UP", state: "Uttar Pradesh", users: 1500, literacyScore: 45, scamRisk: "High" },
      { id: "MH", state: "Maharashtra", users: 3400, literacyScore: 78, scamRisk: "Low" },
      { id: "KA", state: "Karnataka", users: 2800, literacyScore: 82, scamRisk: "Medium" },
      { id: "DL", state: "Delhi", users: 2100, literacyScore: 65, scamRisk: "Medium" },
      { id: "RJ", state: "Rajasthan", users: 1200, literacyScore: 50, scamRisk: "High" },
      { id: "TN", state: "Tamil Nadu", users: 2600, literacyScore: 85, scamRisk: "Low" }
    ]
  });
});

// Health check
router.get('/api/health', (req: Request, res: Response) => {
  res.json({ success: true, message: 'NaviMoney API is running' });
});

export default router;
