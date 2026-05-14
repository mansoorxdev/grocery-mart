export interface Product {
    id: number;
    name: string;
    price: number;
    stock: number;
}

export interface BillItem {
    id: number;
    product: Product;
    quantity: number;
    priceAtPurchase: number;
    totalPrice: number;
}

export interface Bill {
    id: number;
    subTotal: number;
    taxAmount: number;
    discountAmount: number;
    discountPercentage: number;
    grandTotal: number;
    status: string;
    items: BillItem[];
}

export interface EmiOption {
    months: number;
    emiPerMonth: number;
    totalPayable: number;
}

export interface BillDetails {
    bill: Bill;
    emi: {
        isEligible: boolean;
        options: EmiOption[];
    }
}
