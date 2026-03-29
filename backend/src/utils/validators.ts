import Joi from 'joi';

export const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  name: Joi.string().required(),
  age: Joi.number().min(13).max(100),
  language: Joi.string().default('en'),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const riskProfileSchema = Joi.object({
  ageGroup: Joi.string().valid('16-20', '21-25', '26-30').optional(),
  incomeRange: Joi.string().valid('< 3L', '3L-7L', '7L-15L', '> 15L').optional(),
  savingsHabit: Joi.string().valid('new', 'occasional', 'regular', 'strong').optional(),
  investmentGoal: Joi.string().max(255).allow('').optional(),
  riskAppetite: Joi.number().min(1).max(10).optional(),
  income_range: Joi.string().optional(),
  savings_habit: Joi.string().optional(),
  investment_goal: Joi.string().allow('').optional(),
  risk_appetite: Joi.number().min(1).max(10).optional(),
});

export const updateProfileSchema = Joi.object({
  name: Joi.string(),
  age: Joi.number().min(13),
  language: Joi.string(),
  phone: Joi.string(),
});

export const messageSchema = Joi.object({
  content: Joi.string().required().min(1),
  language: Joi.string().default('en'),
});

export const scamReportSchema = Joi.object({
  text_input: Joi.string().required().min(5),
  context: Joi.object().optional(),
  language: Joi.string().optional(),
});

export const lessonProgressSchema = Joi.object({
  quiz_score: Joi.number().min(0).max(100),
  completed: Joi.boolean(),
});

export function validate(schema: Joi.ObjectSchema, data: any) {
  const { error, value } = schema.validate(data, { abortEarly: false });
  if (error) {
    const messages = error.details.map(d => d.message).join(', ');
    throw new Error(`Validation failed: ${messages}`);
  }
  return value;
}
