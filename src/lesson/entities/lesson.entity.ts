// lesson.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Course } from '../../course/entities/course.entity';
import { Chapter } from 'src/chapter/entities/chapter.entity';

@Entity()
export class Lesson {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Chapter, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'chapter_id' })
  chapter: Chapter;

  @Column({ name: 'chapter_id' })
  chapterId: number;

  @Column({ type: 'varchar', length: 200, nullable: false })
  title: string;

  @Column({ name: 'video_url', type: 'varchar', length: 255, nullable: false })
  videoUrl: string;

  @Column({ type: 'int', nullable: true })
  duration: number;

  @Column({ type: 'int', default: 0, name: 'order' })
  order: number; // 'order' là từ khóa trong SQL, nên cần đặt tên cột rõ ràng

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;
}
