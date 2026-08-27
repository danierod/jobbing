import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import type { ApplicationStatus, InterviewPhase, WorkMode } from "../domain/enums";
import { Company } from "./Company";
import { Interview } from "./Interview";
import { Note } from "./Note";
import { ApplicationPrep } from "./ApplicationPrep";
import { Offer } from "./Offer";
import { ActivityEvent } from "./ActivityEvent";

@Entity("applications")
export class Application {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar" })
  companyId: string;

  @ManyToOne(() => Company, (company) => company.applications, { onDelete: "CASCADE" })
  @JoinColumn({ name: "companyId" })
  company: Company;

  @Column({ type: "varchar" })
  roleTitle: string;

  @Column({ type: "varchar" })
  status: ApplicationStatus;

  @Column({ type: "varchar", nullable: true })
  jobUrl: string | null;

  @Column({ type: "varchar", nullable: true })
  location: string | null;

  @Column({ type: "varchar", nullable: true })
  workMode: WorkMode | null;

  @Column({ type: "datetime", nullable: true })
  appliedAt: Date | null;

  @Column({ type: "datetime", nullable: true })
  nextInterviewAt: Date | null;

  @Column({ type: "varchar", nullable: true })
  nextInterviewPhase: InterviewPhase | null;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ type: "int", default: 0 })
  sortOrder: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Interview, (interview) => interview.application)
  interviews: Interview[];

  @OneToMany(() => Note, (note) => note.application)
  notes: Note[];

  @OneToMany(() => ApplicationPrep, (prep) => prep.application)
  prep: ApplicationPrep[];

  @OneToOne(() => Offer, (offer) => offer.application)
  offer: Offer | null;

  @OneToMany(() => ActivityEvent, (event) => event.application)
  activity: ActivityEvent[];
}
