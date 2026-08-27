import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import type { Currency, WorkMode } from "../domain/enums";
import { Application } from "./Application";

@Entity("offers")
export class Offer {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", unique: true })
  applicationId: string;

  @OneToOne(() => Application, (application) => application.offer, { onDelete: "CASCADE" })
  @JoinColumn({ name: "applicationId" })
  application: Application;

  @Column({ type: "real", nullable: true })
  baseSalary: number | null;

  @Column({ type: "varchar", default: "EUR" })
  currency: Currency;

  @Column({ type: "text", nullable: true })
  equity: string | null;

  @Column({ type: "real", nullable: true })
  bonus: number | null;

  @Column({ type: "varchar", nullable: true })
  bonusKind: string | null;

  @Column({ type: "varchar", nullable: true })
  level: string | null;

  @Column({ type: "varchar", nullable: true })
  location: string | null;

  @Column({ type: "varchar", nullable: true })
  workMode: WorkMode | null;

  @Column({ type: "text", nullable: true })
  pto: string | null;

  @Column({ type: "datetime", nullable: true })
  deadline: Date | null;

  @Column({ type: "text", nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
