import { Request, Response } from 'express';
import { scenarioService } from '../services/simulator.js';
import { Database } from '../database/index.js';

export class SimulatorController {
  async simulateSIP(req: Request, res: Response) {
    const userId = req.user!.userId;
    const { monthlyAmount, returnRate, years } = req.body;

    if (!monthlyAmount || !years) {
      return res.status(400).json({
        success: false,
        error: 'monthlyAmount and years are required',
      });
    }

    const result = await scenarioService.simulateSIP(
      monthlyAmount,
      returnRate || 12,
      years
    );

    // Save simulation
    await Database.create('simulations', {
      user_id: userId,
      simulation_type: 'SIP',
      parameters: result.parameters,
      results: result.projections,
    });

    return res.json({
      success: true,
      ...result,
    });
  }

  async compareProducts(req: Request, res: Response) {
    const { monthlyAmount, years } = req.body;

    if (!monthlyAmount || !years) {
      return res.status(400).json({
        success: false,
        error: 'monthlyAmount and years are required',
      });
    }

    const result = await scenarioService.compareInvestmentProducts(monthlyAmount, years);

    return res.json({
      success: true,
      ...result,
    });
  }

  async calculateInterest(req: Request, res: Response) {
    const { principal, rate, years, compound } = req.body;

    if (!principal || !rate || !years) {
      return res.status(400).json({
        success: false,
        error: 'principal, rate, and years are required',
      });
    }

    const result = await scenarioService.calculateInterest(
      principal,
      rate,
      years,
      compound !== false
    );

    return res.json({
      success: true,
      ...result,
    });
  }
}

export const simulatorController = new SimulatorController();
