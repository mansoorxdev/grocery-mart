import { Router } from 'express';
import { BillController } from '../controllers/billController';
import { adminMiddleware } from '../middleware/authMiddleware';

const router = Router();
const billController = new BillController();

router.post('/', billController.createBill);
router.get('/history', billController.getUserHistory);
router.get('/admin/history', adminMiddleware, billController.getAllHistory);

router.get('/:billId', billController.getBill);
router.post('/:billId/items', billController.addItem);
router.delete('/:billId/items/:itemId', billController.removeItem);
router.post('/:billId/checkout', billController.checkout);

// Admin routes
router.get('/admin/stats', adminMiddleware, billController.getStats);
router.patch('/admin/bills/:billId/status', adminMiddleware, billController.updateStatus);
router.get('/admin/reports/export', adminMiddleware, billController.exportReports);

export default router;
