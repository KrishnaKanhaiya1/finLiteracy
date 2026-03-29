import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { riskScoringService } from '../services/riskScoring.js';
import { scenarioService } from '../services/simulator.js';

describe('Risk Scoring Service', () => {
  it('should calculate risk score for conservative investor', async () => {
    const result = await riskScoringService.calculateRiskScore('test-user-1', {
      ageGroup: '16-20',
      incomeRange: '< 3L',
      savingsHabit: 'occasional',
      riskAppetite: 3,
    });

    expect(result.riskScore).toBeLessThan(50);
    expect(result.riskCategory).toBe('Conservative');
    expect(result.recommendations).toHaveLength(4);
  });

  it('should calculate risk score for moderate investor', async () => {
    const result = await riskScoringService.calculateRiskScore('test-user-2', {
      ageGroup: '21-25',
      incomeRange: '3L-7L',
      savingsHabit: 'regular',
      riskAppetite: 5,
    });

    expect(result.riskScore).toBeGreaterThan(30);
    expect(result.riskScore).toBeLessThan(70);
    expect(result.recommendations).toHaveLength(4);
  });

  it('should calculate risk score for aggressive investor', async () => {
    const result = await riskScoringService.calculateRiskScore('test-user-3', {
      ageGroup: '26-30',
      incomeRange: '> 15L',
      savingsHabit: 'strong',
      riskAppetite: 9,
    });

    expect(result.riskScore).toBeGreaterThan(70);
    expect(result.riskCategory).toBe('Aggressive');
  });
});

describe('Scenario Simulator Service', () => {
  it('should simulate SIP correctly', async () => {
    const result = await scenarioService.simulateSIP(5000, 12, 5);

    expect(result.type).toBe('SIP');
    expect(result.projections).toHaveLength(5);
    expect(result.projections[4].year).toBe(5);
    expect(result.projections[4].balance).toBeGreaterThan(300000); // Should be significant
  });

  it('should compare investment products', async () => {
    const result = await scenarioService.compareInvestmentProducts(10000, 10);

    expect(result.comparison).toHaveLength(3);
    expect(result.comparison[1].finalAmount).toBeGreaterThan(result.comparison[0].finalAmount);
  });

  it('should calculate compound interest correctly', async () => {
    const result = await scenarioService.calculateInterest(100000, 10, 2, true);

    expect(result.principal).toBe(100000);
    expect(result.finalAmount).toBe(121000);
    expect(result.interest).toBe(21000);
  });

  it('should calculate simple interest correctly', async () => {
    const result = await scenarioService.calculateInterest(100000, 10, 2, false);

    expect(result.principal).toBe(100000);
    expect(result.finalAmount).toBe(120000);
    expect(result.interest).toBe(20000);
  });
});
