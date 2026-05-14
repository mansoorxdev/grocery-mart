import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export class AuthService {
    private userRepository = AppDataSource.getRepository(User);

    async register(email: string, password: string, role: UserRole = UserRole.USER): Promise<User> {
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = this.userRepository.create({
            email,
            password: hashedPassword,
            role
        });
        return await this.userRepository.save(user);
    }

    // User-only login — rejects if the credentials belong to admin
    async loginAsUser(email: string, password: string): Promise<{ user: User, token: string } | null> {
        const user = await this.userRepository.findOneBy({ email });
        if (!user) return null;

        // Block admin from using user login (extra safety)
        if (user.role === UserRole.ADMIN) return null;

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) return null;

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        return { user, token };
    }

    // Admin-only login — only succeeds for ADMIN_EMAIL + ADMIN_PASSWORD from .env
    async loginAsAdmin(email: string, password: string): Promise<{ user: User, token: string } | null> {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminEmail || !adminPassword) return null;

        // Credentials must match exactly with .env
        if (email !== adminEmail || password !== adminPassword) return null;

        // Ensure admin user exists in DB, seed if not
        let adminUser = await this.userRepository.findOneBy({ email: adminEmail });

        if (!adminUser) {
            const hashedPassword = await bcrypt.hash(adminPassword, 10);
            adminUser = this.userRepository.create({
                email: adminEmail,
                password: hashedPassword,
                role: UserRole.ADMIN
            });
            adminUser = await this.userRepository.save(adminUser);
        }

        const token = jwt.sign(
            { id: adminUser.id, email: adminUser.email, role: adminUser.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        return { user: adminUser, token };
    }

    // Kept for backwards compatibility (used by register check)
    async findByEmail(email: string): Promise<User | null> {
        return await this.userRepository.findOneBy({ email });
    }
}
