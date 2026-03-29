import { Request, Response } from 'express';
import { Database } from '../database/index.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { generateToken } from '../utils/jwt.js';
import { validate, registerSchema, loginSchema, updateProfileSchema } from '../utils/validators.js';
import { riskScoringService } from '../services/riskScoring.js';

export class AuthController {
  async register(req: Request, res: Response) {
    const data = validate(registerSchema, req.body);
    
    const existingUser = await Database.queryOne(
      'SELECT id FROM users WHERE email = $1',
      [data.email]
    );

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered',
      });
    }

    const passwordHash = await hashPassword(data.password);
    const user = await Database.create('users', {
      email: data.email,
      password_hash: passwordHash,
      name: data.name,
      age: data.age,
      language: data.language,
    });

    const token = generateToken({
      userId: user.id,
      email: user.email,
      isAdmin: false,
    });

    // Calculate initial risk profile
    await riskScoringService.calculateRiskScore(user.id, {
      ageGroup: data.age ? (data.age < 21 ? '16-20' : '21-25') : '21-25',
      incomeRange: '< 3L',
      savingsHabit: 'occasional',
      riskAppetite: 5,
    });

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        language: user.language,
      },
      token,
    });
  }

  async login(req: Request, res: Response) {
    const data = validate(loginSchema, req.body);

    const user = await Database.queryOne(
      'SELECT * FROM users WHERE email = $1',
      [data.email]
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    const isPasswordValid = await verifyPassword(data.password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      isAdmin: user.is_admin,
    });

    return res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        language: user.language,
        isAdmin: user.is_admin,
      },
      token,
    });
  }

  async getProfile(req: Request, res: Response) {
    const user = await Database.findById('users', req.user!.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    const riskProfile = await Database.queryOne(
      'SELECT * FROM risk_profiles WHERE user_id = $1',
      [user.id]
    );

    return res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        age: user.age,
        phone: user.phone,
        language: user.language,
        isAdmin: user.is_admin,
        riskProfile,
      },
    });
  }

  async updateProfile(req: Request, res: Response) {
    const data = validate(updateProfileSchema, req.body);

    const user = await Database.update('users', req.user!.userId, data);

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        age: user.age,
        language: user.language,
        isAdmin: user.is_admin,
      },
    });
  }
}

export const authController = new AuthController();
