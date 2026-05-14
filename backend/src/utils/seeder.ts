import { AppDataSource } from '../config/database';
import { Product } from '../entities/Product';
import { User, UserRole } from '../entities/User';
import bcrypt from 'bcryptjs';

export const seedProducts = async () => {
    const productRepository = AppDataSource.getRepository(Product);
    const billItemRepository = AppDataSource.getRepository(require('../entities/BillItem').BillItem);
    const billRepository = AppDataSource.getRepository(require('../entities/Bill').Bill);
    const userRepository = AppDataSource.getRepository(User);

    // Initialize Admin from .env
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (adminEmail && adminPassword) {
        const adminExists = await userRepository.findOneBy({ email: adminEmail });
        if (!adminExists) {
            console.log('Initializing admin user...');
            const hashedAdminPassword = await bcrypt.hash(adminPassword, 10);
            const admin = userRepository.create({
                email: adminEmail,
                password: hashedAdminPassword,
                role: UserRole.ADMIN
            });
            await userRepository.save(admin);
            console.log('Admin user initialized successfully.');
        }
    }
    
    const count = await productRepository.count();
    if (count > 0) return;

    await AppDataSource.query('TRUNCATE TABLE "bill_items", "bills", "products" RESTART IDENTITY CASCADE');

    console.log('Seeding default products...');
    const products = [
        { name: 'Basmati Rice (5kg)', price: 5.50, stock: 50 },
        { name: 'Whole Wheat Atta (10kg)', price: 4.60, stock: 40 },
        { name: 'Fresh Milk (1L)', price: 0.80, stock: 100 },
        { name: 'Farm Eggs (1 Dozen)', price: 1.00, stock: 60 },
        { name: 'Sunflower Oil (1L)', price: 1.70, stock: 80 },
        { name: 'Toor Dal (1kg)', price: 1.90, stock: 35 },
        { name: 'Fresh Apples (1kg)', price: 2.40, stock: 25 },
    ];
    
    await productRepository.save(products);
    console.log('Products seeded successfully.');
};
