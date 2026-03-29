export class ScenarioSimulatorService {
  async simulateSIP(monthlyAmount: number, returnRate: number, years: number) {
    const months = years * 12;
    const monthlyReturn = returnRate / 12 / 100;
    
    const projections = [];
    let balance = 0;

    for (let month = 1; month <= months; month++) {
      balance = (balance + monthlyAmount) * (1 + monthlyReturn);
      
      if (month % 12 === 0) {
        projections.push({
          year: Math.ceil(month / 12),
          balance: Math.round(balance),
          totalInvested: monthlyAmount * month,
          gain: Math.round(balance - monthlyAmount * month),
        });
      }
    }

    return {
      type: 'SIP',
      parameters: { monthlyAmount, returnRate, years },
      projections,
      notes: 'This is a simplified projection. Actual returns may vary.',
    };
  }

  async compareInvestmentProducts(
    monthlyAmount: number,
    years: number
  ) {
    const months = years * 12;
    const totalInvested = monthlyAmount * months;

    // Fixed Deposit (historical ~6.5% per annum)
    const fdRate = 0.065;
    let fdBalance = 0;
    for (let i = 0; i < months; i++) {
      fdBalance = (fdBalance + monthlyAmount) * (1 + fdRate / 12);
    }

    // Index Fund (historical ~12% per annum)
    const indexRate = 0.12;
    let indexBalance = 0;
    for (let i = 0; i < months; i++) {
      indexBalance = (indexBalance + monthlyAmount) * (1 + indexRate / 12);
    }

    // Conservative portfolio (60% FD, 40% index)
    const conservativeRate = fdRate * 0.6 + indexRate * 0.4;
    let conservativeBalance = 0;
    for (let i = 0; i < months; i++) {
      conservativeBalance = (conservativeBalance + monthlyAmount) * (1 + conservativeRate / 12);
    }

    return {
      comparison: [
        {
          type: 'Fixed Deposit (6.5%)',
          finalAmount: Math.round(fdBalance),
          gain: Math.round(fdBalance - totalInvested),
          risk: 'Very Low',
        },
        {
          type: 'Index Fund SIP (12%)',
          finalAmount: Math.round(indexBalance),
          gain: Math.round(indexBalance - totalInvested),
          risk: 'Moderate',
        },
        {
          type: 'Balanced (60/40)',
          finalAmount: Math.round(conservativeBalance),
          gain: Math.round(conservativeBalance - totalInvested),
          risk: 'Moderate-Low',
        },
      ],
      disclaimer: 'These are simplified projections based on historical averages. Actual returns vary.',
    };
  }

  async calculateInterest(principal: number, annualRate: number, years: number, compound: boolean = true) {
    if (compound) {
      const amount = principal * Math.pow(1 + annualRate / 100, years);
      const interest = amount - principal;
      return {
        principal,
        finalAmount: Math.round(amount),
        interest: Math.round(interest),
        returnPercentage: Math.round((interest / principal) * 100),
      };
    } else {
      const interest = (principal * annualRate * years) / 100;
      return {
        principal,
        finalAmount: Math.round(principal + interest),
        interest: Math.round(interest),
        returnPercentage: Math.round((interest / principal) * 100),
      };
    }
  }
}

export const scenarioService = new ScenarioSimulatorService();
