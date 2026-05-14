import { AppDataSource } from '../config/database';
import { Bill } from '../entities/Bill';
import { BillItem } from '../entities/BillItem';
import { Product } from '../entities/Product';
import { Not } from 'typeorm';
import { TAX_RATE, calculateEmiOptions, EMI_THRESHOLD, DISCOUNT_THRESHOLD, DISCOUNT_RATE } from '../utils/emiCalculator';

export class BillService {
    private billRepository = AppDataSource.getRepository(Bill);
    private billItemRepository = AppDataSource.getRepository(BillItem);
    private productRepository = AppDataSource.getRepository(Product);

    async createBill(userId: number): Promise<Bill> {
        const bill = this.billRepository.create({ userId });
        return await this.billRepository.save(bill);
    }

    async addItemToBill(billId: number, productId: number, quantity: number): Promise<BillItem> {
        const bill = await this.billRepository.findOne({ where: { id: billId }, relations: ['items'] });
        if (!bill) throw new Error('Bill not found');
        if (bill.status === 'COMPLETED') throw new Error('Cannot add items to a completed bill');

        const product = await this.productRepository.findOneBy({ id: productId });
        if (!product) throw new Error('Product not found');

        let billItem = await this.billItemRepository.findOne({
            where: { bill: { id: billId }, product: { id: productId } }
        });

        if (billItem) {
            const newQuantity = billItem.quantity + quantity;
            if (newQuantity <= 0) {
                await this.billItemRepository.delete(billItem.id);
                await this.updateBillTotals(billId);
                return billItem;
            }
            if (newQuantity > 5) throw new Error('Maximum 5 units allowed per item');
            if (product.stock < newQuantity) throw new Error('Insufficient stock');
            
            billItem.quantity = newQuantity;
            billItem.totalPrice = billItem.quantity * billItem.priceAtPurchase;
        } else {
            if (quantity <= 0) throw new Error('Quantity must be positive');
            if (quantity > 5) throw new Error('Maximum 5 units allowed per item');
            if (product.stock < quantity) throw new Error('Insufficient stock');
            
            billItem = this.billItemRepository.create({
                bill,
                product,
                quantity,
                priceAtPurchase: product.price,
                totalPrice: product.price * quantity
            });
        }

        await this.billItemRepository.save(billItem);
        await this.updateBillTotals(billId);

        return billItem;
    }

    async removeItemFromBill(billId: number, itemId: number): Promise<void> {
        const bill = await this.billRepository.findOneBy({ id: billId });
        if (!bill) throw new Error('Bill not found');
        if (bill.status === 'COMPLETED') throw new Error('Cannot remove items from a completed bill');

        await this.billItemRepository.delete({ id: itemId, bill: { id: billId } });
        await this.updateBillTotals(billId);
    }

    async getBillDetails(billId: number): Promise<any> {
        const bill = await this.billRepository.findOne({
            where: { id: billId },
            relations: ['items', 'items.product']
        });

        if (!bill) throw new Error('Bill not found');

        let emiOptions = null;
        let isEmiEligible = false;

        if (bill.grandTotal > EMI_THRESHOLD) {
            isEmiEligible = true;
            emiOptions = calculateEmiOptions(bill.grandTotal);
        }

        return {
            bill,
            emi: {
                isEligible: isEmiEligible,
                options: emiOptions
            }
        };
    }

    async checkoutBill(billId: number, paymentMethod: string): Promise<Bill> {
        const bill = await this.billRepository.findOne({
            where: { id: billId },
            relations: ['items', 'items.product']
        });

        if (!bill) throw new Error('Bill not found');
        if (bill.status === 'COMPLETED') throw new Error('Bill is already completed');
        if (!bill.items || bill.items.length === 0) throw new Error('Cannot checkout an empty bill');

        // Deduct stock
        for (const item of bill.items) {
            item.product.stock -= item.quantity;
            await this.productRepository.save(item.product);
        }

        bill.status = 'COMPLETED';
        bill.paymentMethod = paymentMethod;
        return await this.billRepository.save(bill);
    }

    async getUserHistory(userId: number): Promise<Bill[]> {
        return await this.billRepository.find({
            where: { userId, status: 'COMPLETED' },
            relations: ['items', 'items.product'],
            order: { createdAt: 'DESC' }
        });
    }

    async getAllHistory(page: number = 1, limit: number = 20): Promise<any> {
        const skip = (page - 1) * limit;
        
        const [orders, total] = await this.billRepository.findAndCount({
            where: {
                status: Not('DRAFT')
            },
            relations: ['items', 'items.product', 'user'],
            order: { createdAt: 'DESC' },
            skip,
            take: limit
        });

        return {
            orders,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page
        };
    }

    async getAdminStats(): Promise<any> {
        const completedBills = await this.billRepository.find({
            where: { status: 'COMPLETED' }
        });

        const totalRevenue = completedBills.reduce((sum, bill) => sum + bill.grandTotal, 0);
        const totalOrders = completedBills.length;
        const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

        return {
            totalRevenue,
            totalOrders,
            avgOrderValue
        };
    }

    async updateBillStatus(billId: number, status: string): Promise<Bill> {
        const bill = await this.billRepository.findOneBy({ id: billId });
        if (!bill) throw new Error('Bill not found');
        
        bill.status = status;
        return await this.billRepository.save(bill);
    }

    async getOrdersForExport(): Promise<string> {
        const bills = await this.billRepository.find({
            relations: ['items', 'items.product', 'user'],
            order: { createdAt: 'DESC' }
        });

        let csv = 'Order ID,Date,User,Payment Method,Subtotal,Tax,Grand Total,Status\n';
        bills.forEach(bill => {
            csv += `${bill.id},${bill.createdAt.toISOString()},${bill.user?.email || 'Walk-in'},${bill.paymentMethod || 'N/A'},${bill.subTotal},${bill.taxAmount},${bill.grandTotal},${bill.status}\n`;
        });

        return csv;
    }

    private async updateBillTotals(billId: number): Promise<void> {
        const bill = await this.billRepository.findOne({
            where: { id: billId },
            relations: ['items']
        });
        if (!bill) return;

        const subTotal = bill.items.reduce((sum, item) => sum + item.totalPrice, 0);
        const taxAmount = subTotal * TAX_RATE;
        let grandTotal = subTotal + taxAmount;
        
        let discountAmount = 0;
        let discountPercentage = 0;

        if (grandTotal > DISCOUNT_THRESHOLD) {
            discountPercentage = DISCOUNT_RATE * 100;
            discountAmount = grandTotal * DISCOUNT_RATE;
            grandTotal -= discountAmount;
        }

        bill.subTotal = subTotal;
        bill.taxAmount = taxAmount;
        bill.discountAmount = discountAmount;
        bill.discountPercentage = discountPercentage;
        bill.grandTotal = grandTotal;

        await this.billRepository.save(bill);
    }
}
