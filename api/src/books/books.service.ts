import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  private async assertGenreExists(genreId: number) {
    const genre = await this.prisma.genre.findUnique({
      where: { id: genreId },
    });
    if (!genre) {
      throw new BadRequestException(`Genre ${genreId} does not exist`);
    }
  }

  private async assertIsbnFree(isbn: string, ignoreId?: number) {
    const existing = await this.prisma.book.findUnique({ where: { isbn } });
    if (existing && existing.id !== ignoreId) {
      throw new ConflictException('A book with this ISBN already exists');
    }
  }

  async create(dto: CreateBookDto) {
    await this.assertGenreExists(dto.genreId);
    await this.assertIsbnFree(dto.isbn);
    return this.prisma.book.create({
      data: { ...dto, availableCopies: dto.totalCopies },
    });
  }

  async findAll(params: {
    genreId?: number;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(params.page ?? 1, 1);
    const limit = Math.min(Math.max(params.limit ?? 10, 1), 100);

    const where: Prisma.BookWhereInput = {};
    if (params.genreId) {
      where.genreId = params.genreId;
    }
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { author: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
        include: { genre: true },
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) {
      throw new NotFoundException(`Book with id ${id} not found`);
    }
    return book;
  }

  async update(id: number, dto: UpdateBookDto) {
    const book = await this.findOne(id);
    if (dto.genreId !== undefined) await this.assertGenreExists(dto.genreId);
    if (dto.isbn !== undefined) await this.assertIsbnFree(dto.isbn, id);

    const data: Prisma.BookUncheckedUpdateInput = { ...dto };
    if (dto.totalCopies !== undefined) {
      const availableCopies =
        book.availableCopies + (dto.totalCopies - book.totalCopies);
      if (availableCopies < 0) {
        throw new BadRequestException(
          'totalCopies cannot be lower than the number of copies currently borrowed',
        );
      }
      data.availableCopies = availableCopies;
    }

    return this.prisma.book.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.book.delete({ where: { id } });
  }
}
