import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany, ManyToOne } from 'typeorm';
import { BillItem } from './BillItem';
import { User } from './User';

@Entity('bills')
export class Bill {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'float', default: 0 })
    subTotal!: number;

    @Column({ type: 'float', default: 0 })
    taxAmount!: number;

    @Column({ type: 'float', default: 0 })
    grandTotal!: number;
    
    @Column({ type: 'float', default: 0 })
    discountAmount!: number;

    @Column({ type: 'float', default: 0 })
    discountPercentage!: number;

    @Column({ type: 'varchar', default: 'DRAFT' })
    status!: string; // 'DRAFT' or 'COMPLETED'

    @Column({ type: 'varchar', nullable: true })
    paymentMethod!: string;

    @ManyToOne(() => User)
    user!: User;

    @Column()
    userId!: number;

    @OneToMany(() => BillItem, (item) => item.bill, { cascade: true })
    items!: BillItem[];

    @CreateDateColumn()
    createdAt!: Date;
}
