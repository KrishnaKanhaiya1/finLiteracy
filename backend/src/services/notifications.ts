import { Database } from '../database/index.js';

export class NotificationService {
  async createAlert(userId: string, alertType: string, message: string, severity: string = 'info') {
    return Database.create('financial_alerts', {
      user_id: userId,
      alert_type: alertType,
      message,
      severity,
    });
  }

  async getUserAlerts(userId: string, unreadOnly: boolean = false) {
    let query = 'SELECT * FROM financial_alerts WHERE user_id = $1';
    const params: any[] = [userId];

    if (unreadOnly) {
      query += ' AND read = false';
    }

    query += ' ORDER BY created_at DESC LIMIT 20';

    const result = await Database.query(query, params);
    return result.rows;
  }

  async markAlertAsRead(alertId: string) {
    return Database.update('financial_alerts', alertId, { read: true });
  }

  async analyzeBudgetAndSuggestAlerts(userId: string) {
    const categories = await Database.query(
      'SELECT * FROM transaction_categories WHERE user_id = $1',
      [userId]
    );

    const alerts = [];

    for (const category of categories.rows) {
      const percentUsed = (category.spent_this_month / category.monthly_budget) * 100;

      if (percentUsed > 100) {
        alerts.push({
          type: 'budget_exceeded',
          message: `You've exceeded your ${category.category} budget by ₹${Math.round(
            category.spent_this_month - category.monthly_budget
          )}`,
          severity: 'high',
        });
      } else if (percentUsed > 80) {
        alerts.push({
          type: 'budget_warning',
          message: `You're using ${Math.round(percentUsed)}% of your ${category.category} budget`,
          severity: 'medium',
        });
      }
    }

    return alerts;
  }
}

export const notificationService = new NotificationService();
