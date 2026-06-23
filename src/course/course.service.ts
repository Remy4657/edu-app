import { Injectable } from '@nestjs/common';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Course } from './entities/course.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CourseService {
  constructor(
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
  ) {}
  findAll() {
    return this.courseRepository.find({
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        thumbnail_url: true,
      },
    });
  }

  async findOne(id: number): Promise<Course> {
    return this.courseRepository
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.chapters', 'chapter')
      .leftJoinAndSelect('chapter.lessons', 'lesson')
      .where('course.id = :id', { id })
      .orderBy('chapter.order', 'ASC') // sắp xếp chapter theo order
      .addOrderBy('lesson.order', 'ASC') // sắp xếp lesson theo order bên trong từng chapter
      .getOne();
  }
  create(createCourseDto: CreateCourseDto) {
    return 'This action adds a new course';
  }
  update(id: number, updateCourseDto: UpdateCourseDto) {
    return `This action updates a #${id} course`;
  }

  remove(id: number) {
    return `This action removes a #${id} course`;
  }
}
