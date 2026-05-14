import { AppDataSource } from '../config/database';
import { Product } from '../entities/Product';

export class ProductService {
    private productRepository = AppDataSource.getRepository(Product);

    async createProduct(name: string, price: number, stock: number, imageUrl?: string): Promise<Product> {
        const product = this.productRepository.create({ name, price, stock, imageUrl });
        return await this.productRepository.save(product);
    }

    async updateProduct(id: number, name: string, price: number, stock: number, imageUrl?: string): Promise<Product | null> {
        const product = await this.getProductById(id);
        if (!product) return null;
        product.name = name;
        product.price = price;
        product.stock = stock;
        if (imageUrl) product.imageUrl = imageUrl;
        return await this.productRepository.save(product);
    }

    async getAllProducts(): Promise<Product[]> {
        return await this.productRepository.find();
    }

    async getProductById(id: number): Promise<Product | null> {
        return await this.productRepository.findOneBy({ id });
    }

    async deleteProduct(id: number): Promise<void> {
        await this.productRepository.delete(id);
    }
}
