import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  NotFoundException,
} from '@nestjs/common';
import { CourseService } from './course.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Controller('/api/v1')
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Get('/course')
  findAll() {
    console.log('hi');
    return this.courseService.findAll();
  }

  @Get('/course/:id')
  async findOne(@Param('id') id: string) {
    const course = await this.courseService.findOne(+id); // ép kiểu sang number
    if (!course) {
      throw new NotFoundException(`Không tìm thấy khóa học với ID ${id}`);
    }
    return course;
  }
  @Post()
  create(@Body() createCourseDto: CreateCourseDto) {
    return this.courseService.create(createCourseDto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCourseDto: UpdateCourseDto) {
    return this.courseService.update(+id, updateCourseDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.courseService.remove(+id);
  }
}
