import { Response, NextFunction } from 'express';
import { BillService } from '../services/billService';
import { AuthRequest } from '../middleware/authMiddleware';

const billService = new BillService();

export class BillController {
    async createBill(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.id;
            if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

            const bill = await billService.createBill(userId);
            res.status(201).json({ success: true, data: bill });
        } catch (error) {
            next(error);
        }
    }

    async addItem(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const billId = Number(req.params.billId);
            const { productId, quantity } = req.body;

            if (!productId || typeof quantity !== 'number' || quantity === 0) {
                return res.status(400).json({ success: false, message: 'Invalid product ID or quantity' });
            }

            const item = await billService.addItemToBill(billId, productId, quantity);
            res.status(200).json({ success: true, data: item });
        } catch (error: any) {
            if (error.message.includes('not found') || error.message.includes('stock')) {
                return res.status(400).json({ success: false, message: error.message });
            }
            next(error);
        }
    }

    async removeItem(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const billId = Number(req.params.billId);
            const itemId = Number(req.params.itemId);

            await billService.removeItemFromBill(billId, itemId);
            res.status(200).json({ success: true, message: 'Item removed successfully' });
        } catch (error: any) {
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            next(error);
        }
    }

    async getBill(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const billId = Number(req.params.billId);
            const details = await billService.getBillDetails(billId);
            res.status(200).json({ success: true, data: details });
        } catch (error: any) {
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            next(error);
        }
    }

    async checkout(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const billId = Number(req.params.billId);
            const { paymentMethod } = req.body;
            if (!paymentMethod) {
                return res.status(400).json({ success: false, message: 'Payment method is required' });
            }

            const bill = await billService.checkoutBill(billId, paymentMethod);
            res.status(200).json({ success: true, message: 'Checkout successful', data: bill });
        } catch (error: any) {
             if (error.message.includes('already completed') || error.message.includes('empty bill')) {
                return res.status(400).json({ success: false, message: error.message });
            }
            next(error);
        }
    }

    async getUserHistory(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.id;
            if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

            const history = await billService.getUserHistory(userId);
            res.status(200).json({ success: true, data: history });
        } catch (error) {
            next(error);
        }
    }

    async getAllHistory(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 20;
            const data = await billService.getAllHistory(page, limit);
            res.status(200).json({ success: true, data: data.orders, meta: { total: data.total, totalPages: data.totalPages, currentPage: data.currentPage } });
        } catch (error) {
            next(error);
        }
    }

    async getStats(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const stats = await billService.getAdminStats();
            res.status(200).json({ success: true, data: stats });
        } catch (error) {
            next(error);
        }
    }

    async updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const billId = Number(req.params.billId);
            const { status } = req.body;
            const bill = await billService.updateBillStatus(billId, status);
            res.status(200).json({ success: true, data: bill });
        } catch (error) {
            next(error);
        }
    }

    async exportReports(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const csv = await billService.getOrdersForExport();
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename=sales_report.csv');
            res.status(200).send(csv);
        } catch (error) {
            next(error);
        }
    }
}
