import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_DAYS = 14;
const FINE_PER_DAY = 10;

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const books = await this.prisma.book.findMany({
      where: { id: { in: dto.bookIds } },
    });
    if (books.length !== dto.bookIds.length) {
      throw new BadRequestException('One or more books do not exist');
    }

    await this.prisma.borrowRequest.createMany({
      data: dto.bookIds.map((bookId) => ({ userId, bookId })),
    });

    return this.prisma.borrowRequest.findMany({
      where: { userId, bookId: { in: dto.bookIds } },
      orderBy: { id: 'desc' },
      take: dto.bookIds.length,
      include: { book: true },
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { id: 'desc' },
      include: { book: true },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { id: 'desc' },
      include: {
        book: true,
        user: { select: { id: true, email: true, name: true } },
      },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });
    if (!request) {
      throw new NotFoundException(`Borrow request ${id} not found`);
    }
    if (request.status === dto.status) {
      throw new BadRequestException(`Request is already ${dto.status}`);
    }
    if (request.status === BorrowStatus.RETURNED) {
      throw new BadRequestException('A returned request cannot change again');
    }

    if (dto.status === BorrowStatus.APPROVED) {
      if (request.status !== BorrowStatus.PENDING) {
        throw new BadRequestException('Only pending requests can be approved');
      }
      const dueDate = new Date(Date.now() + LOAN_DAYS * 24 * 60 * 60 * 1000);
      return this.prisma.$transaction(async (tx) => {
        const claimed = await tx.book.updateMany({
          where: { id: request.bookId, availableCopies: { gt: 0 } },
          data: { availableCopies: { decrement: 1 } },
        });
        if (claimed.count === 0) {
          throw new BadRequestException('No copies available');
        }
        return tx.borrowRequest.update({
          where: { id },
          data: { status: BorrowStatus.APPROVED, dueDate },
        });
      });
    }

    if (dto.status === BorrowStatus.RETURNED) {
      if (request.status !== BorrowStatus.APPROVED || !request.dueDate) {
        throw new BadRequestException('Only approved requests can be returned');
      }
      const returnedAt = new Date();
      const fineAmount = calculateFine(
        request.dueDate,
        returnedAt,
        FINE_PER_DAY,
      );
      return this.prisma.$transaction(async (tx) => {
        await tx.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { increment: 1 } },
        });
        return tx.borrowRequest.update({
          where: { id },
          data: { status: BorrowStatus.RETURNED, returnedAt, fineAmount },
        });
      });
    }

    // REJECTED
    if (request.status !== BorrowStatus.PENDING) {
      throw new BadRequestException('Only pending requests can be rejected');
    }
    return this.prisma.borrowRequest.update({
      where: { id },
      data: { status: BorrowStatus.REJECTED },
    });
  }
}
