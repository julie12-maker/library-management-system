import { BadRequestException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { BorrowRequestsService } from './borrow-requests.service';

describe('BorrowRequestsService.updateStatus', () => {
  const DAY = 24 * 60 * 60 * 1000;
  let prisma: any;
  let tx: any;
  let service: BorrowRequestsService;

  beforeEach(() => {
    tx = {
      book: { update: jest.fn(), updateMany: jest.fn() },
      borrowRequest: { update: jest.fn().mockImplementation(async (a) => a) },
    };
    prisma = {
      borrowRequest: { findUnique: jest.fn(), update: jest.fn() },
      $transaction: jest.fn().mockImplementation((fn) => fn(tx)),
    };
    service = new BorrowRequestsService(prisma);
  });

  it('charges a fine when an approved request is returned late', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      bookId: 5,
      status: BorrowStatus.APPROVED,
      dueDate: new Date(Date.now() - 3 * DAY - 1000),
    });
    await service.updateStatus(1, { status: BorrowStatus.RETURNED });
    const data = tx.borrowRequest.update.mock.calls[0][0].data;
    expect(data.status).toBe(BorrowStatus.RETURNED);
    expect(data.fineAmount).toBe(40);
  });

  it('charges no fine when returned on time', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      bookId: 5,
      status: BorrowStatus.APPROVED,
      dueDate: new Date(Date.now() + 5 * DAY),
    });
    await service.updateStatus(1, { status: BorrowStatus.RETURNED });
    expect(tx.borrowRequest.update.mock.calls[0][0].data.fineAmount).toBe(0);
  });

  it('refuses to return a request that was never approved', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      bookId: 5,
      status: BorrowStatus.PENDING,
      dueDate: null,
    });
    await expect(
      service.updateStatus(1, { status: BorrowStatus.RETURNED }),
    ).rejects.toThrow(BadRequestException);
  });

  it('refuses to approve when no copies are available', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      bookId: 5,
      status: BorrowStatus.PENDING,
      dueDate: null,
    });
    tx.book.updateMany.mockResolvedValue({ count: 0 });
    await expect(
      service.updateStatus(1, { status: BorrowStatus.APPROVED }),
    ).rejects.toThrow('No copies available');
  });
});
