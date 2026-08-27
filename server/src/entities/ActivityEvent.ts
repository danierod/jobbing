import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import type { ActivityType } from "../domain/enums";
import { Application } from "./Application";

@Entity("activity_events")
export class ActivityEvent {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar" })
  applicationId: string;

  @ManyToOne(() => Application, (application) => application.activity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "applicationId" })
  application: Application;

  @Column({ type: "varchar" })
  type: ActivityType;

  @Column({ type: "text" })
  message: string;

  @Column({ type: "text", nullable: true })
  metadata: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
