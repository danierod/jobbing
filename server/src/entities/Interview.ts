import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import type { InterviewOutcome, InterviewPhase } from "../domain/enums";
import { Application } from "./Application";

@Entity("interviews")
export class Interview {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar" })
  applicationId: string;

  @ManyToOne(() => Application, (application) => application.interviews, { onDelete: "CASCADE" })
  @JoinColumn({ name: "applicationId" })
  application: Application;

  @Column({ type: "varchar" })
  phase: InterviewPhase;

  @Column({ type: "datetime" })
  scheduledAt: Date;

  @Column({ type: "int", nullable: true })
  durationMinutes: number | null;

  @Column({ type: "varchar", default: "scheduled" })
  outcome: InterviewOutcome;

  @Column({ type: "text", nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
