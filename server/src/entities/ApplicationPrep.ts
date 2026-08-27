import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import type { InterviewPhase } from "../domain/enums";
import { Application } from "./Application";

@Entity("application_prep")
@Unique(["applicationId", "phase"])
export class ApplicationPrep {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar" })
  applicationId: string;

  @ManyToOne(() => Application, (application) => application.prep, { onDelete: "CASCADE" })
  @JoinColumn({ name: "applicationId" })
  application: Application;

  @Column({ type: "varchar" })
  phase: InterviewPhase;

  @Column({ type: "text", default: "" })
  body: string;

  @UpdateDateColumn()
  updatedAt: Date;
}
