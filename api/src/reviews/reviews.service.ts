import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, bookId: number, dto: CreateReviewDto) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) throw new NotFoundException(`Book ${bookId} not found`);

    const existing = await this.prisma.review.findUnique({
      where: { userId_bookId: { userId, bookId } },
    });
    if (existing) {
      throw new ConflictException('You have already reviewed this book');
    }

    return this.prisma.review.create({
      data: { userId, bookId, rating: dto.rating, comment: dto.comment },
      include: { user: { select: { id: true, name: true } } },
    });
  }

  async findForBook(bookId: number) {
    const reviews = await this.prisma.review.findMany({
      where: { bookId },
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true } } },
    });
    const average =
      reviews.length === 0
        ? 0
        : reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    return {
      reviews,
      count: reviews.length,
      average: Math.round(average * 10) / 10,
    };
  }

  private async findOwned(id: number, userId: number) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException(`Review ${id} not found`);
    if (review.userId !== userId) {
      throw new ForbiddenException('You can only change your own review');
    }
    return review;
  }

  async update(id: number, userId: number, dto: UpdateReviewDto) {
    await this.findOwned(id, userId);
    return this.prisma.review.update({
      where: { id },
      data: dto,
      include: { user: { select: { id: true, name: true } } },
    });
  }

  async remove(id: number, userId: number) {
    await this.findOwned(id, userId);
    return this.prisma.review.delete({ where: { id } });
  }
}
