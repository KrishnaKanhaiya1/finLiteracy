import { Request, Response } from 'express';
import { Database } from '../database/index.js';
import { admin } from '../config/firebaseAdmin.js';
import { twilioService } from '../services/twilioService.js';

export class TransactionController {
  async simulateTransaction(req: Request, res: Response) {
    const userId = req.user!.userId;
    const { amount, category, merchant, description } = req.body;

    if (!amount || !merchant) {
      return res.status(400).json({ success: false, error: 'Amount and merchant are required' });
    }

    try {
      // 1. Save to database
      const result = await Database.create('transactions', {
        user_id: userId,
        amount,
        category: category || 'General',
        merchant,
        description: description || ''
      });

      // 2. Analyze transaction (Mock behavioral nudges)
      const dailyBudget = 3000; // Mock budget for computation
      const weeklyLimit = 15000;
      let nudgeMessage = '';
      let isCritical = false;

      if (amount > 1000 && category === 'Food') {
         nudgeMessage = `⚠️ You spent ₹${amount} on ${merchant} today — above your limit. Reduce this category to save ₹5k/month`;
         isCritical = true;
      } else if (amount > (dailyBudget * 0.5)) {
         const percentage = Math.round((amount / dailyBudget) * 100);
         nudgeMessage = `₹${amount} at ${merchant} = ${percentage}% of your daily budget ☕`;
         isCritical = false;
      } else {
         nudgeMessage = `Spent ₹${amount} at ${merchant}. You're well within your daily budget!`;
         isCritical = false;
      }

      // 3. Push to Firebase for real-time frontend popup
      if (admin.apps.length > 0) {
        try {
          const db = admin.firestore();
          await db.collection('nudges').doc(userId).set({
            merchant,
            amount,
            message: nudgeMessage,
            type: isCritical ? 'warning' : 'info',
            timestamp: admin.firestore.FieldValue.serverTimestamp()
          });
        } catch (fbErr) {
          console.error("Firebase push failed:", fbErr);
        }
      }

      // 4. Send Twilio SMS for critical alerts
      if (isCritical) {
        // Find user phone number (assume we have one, or fallback)
        const userResult = await Database.query('SELECT phone FROM users WHERE id = $1', [userId]);
        const phone = userResult.rows[0]?.phone || '+919999999999'; // fallback dummy
        
        await twilioService.sendFinancialAlert(phone, `NaviMoney Alert: ${nudgeMessage}`);
      }

      return res.json({
        success: true,
        transaction: result,
        nudge: nudgeMessage,
        isCritical
      });
    } catch (error) {
      console.error('Transaction simulation error:', error);
      return res.status(500).json({ success: false, error: 'Failed to process transaction' });
    }
  }

  // Stream Firebase Nudges to Frontend via SSE (avoids needing client Firebase API keys)
  streamNudges(req: Request, res: Response) {
    const userId = req.user!.userId;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    res.write(`data: ${JSON.stringify({ message: "Connected to Firebase Nudge Stream" })}\n\n`);

    if (admin.apps.length > 0) {
      const db = admin.firestore();
      const unsubscribe = db.collection('nudges').doc(userId).onSnapshot(
        (docSnapshot) => {
          if (docSnapshot.exists) {
            const data = docSnapshot.data();
            res.write(`data: ${JSON.stringify(data)}\n\n`);
          }
        },
        (error) => {
          console.error("Firebase Snapshot Error:", error);
        }
      );

      // Cleanup on client disconnect
      req.on('close', () => {
        unsubscribe();
      });
    } else {
      res.write(`data: ${JSON.stringify({ error: "Firebase not initialized" })}\n\n`);
    }
  }
}

export const transactionController = new TransactionController();
