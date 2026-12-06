import { ConflictException, ForbiddenException } from '@nestjs/common';
import { ReviewsService } from './reviews.service';

describe('ReviewsService', () => {
  let prisma: any;
  let service: ReviewsService;

  beforeEach(() => {
    prisma = {
      book: { findUnique: jest.fn().mockResolvedValue({ id: 6 }) },
      review: {
        findUnique: jest.fn(),
        create: jest.fn().mockResolvedValue({ id: 1 }),
        update: jest.fn().mockResolvedValue({ id: 1 }),
        delete: jest.fn(),
        findMany: jest.fn(),
      },
    };
    service = new ReviewsService(prisma);
  });

  it('rejects a second review by the same user for the same book', async () => {
    prisma.review.findUnique.mockResolvedValue({ id: 1 });
    await expect(service.create(2, 6, { rating: 5 })).rejects.toThrow(
      ConflictException,
    );
  });

  it('blocks editing another user\'s review', async () => {
    prisma.review.findUnique.mockResolvedValue({ id: 1, userId: 2 });
    await expect(service.update(1, 99, { rating: 1 })).rejects.toThrow(
      ForbiddenException,
    );
    expect(prisma.review.update).not.toHaveBeenCalled();
  });

  it('computes the average rating', async () => {
    prisma.review.findMany.mockResolvedValue([{ rating: 5 }, { rating: 3 }]);
    const result = await service.findForBook(6);
    expect(result.average).toBe(4);
    expect(result.count).toBe(2);
  });
});
