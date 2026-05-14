import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/authService';

const authService = new AuthService();

export class AuthController {
    async register(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({ success: false, message: 'Email and password are required' });
            }

            // Block registration with admin email
            if (email === process.env.ADMIN_EMAIL) {
                return res.status(403).json({ success: false, message: 'Registration not allowed for this email' });
            }

            const existingUser = await authService.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({ success: false, message: 'User already exists' });
            }

            const user = await authService.register(email, password);
            res.status(201).json({ 
                success: true, 
                message: 'User registered successfully',
                data: { id: user.id, email: user.email, role: user.role }
            });
        } catch (error) {
            next(error);
        }
    }

    // User-only login — blocks admin from logging in here
    async login(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({ success: false, message: 'Email and password are required' });
            }

            // Prevent admin from using user login
            if (email === process.env.ADMIN_EMAIL) {
                return res.status(403).json({ success: false, message: 'Admins must use the admin login portal' });
            }

            const result = await authService.loginAsUser(email, password);
            if (!result) {
                return res.status(401).json({ success: false, message: 'Invalid email or password' });
            }

            res.status(200).json({ 
                success: true, 
                message: 'Login successful',
                data: {
                    user: { id: result.user.id, email: result.user.email, role: result.user.role },
                    token: result.token
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Admin-only login — blocks regular users from using this
    async adminLogin(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({ success: false, message: 'Email and password are required' });
            }

            const result = await authService.loginAsAdmin(email, password);
            if (!result) {
                return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
            }

            res.status(200).json({ 
                success: true, 
                message: 'Admin login successful',
                data: {
                    user: { id: result.user.id, email: result.user.email, role: result.user.role },
                    token: result.token
                }
            });
        } catch (error) {
            next(error);
        }
    }
}
