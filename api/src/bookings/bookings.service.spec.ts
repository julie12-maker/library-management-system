import { BadRequestException, ConflictException } from '@nestjs/common';
import { BookingsService } from './bookings.service';

describe('BookingsService.create', () => {
  const future = (hours: number) =>
    new Date(Date.now() + hours * 60 * 60 * 1000);

  let prisma: any;
  let service: BookingsService;

  beforeEach(() => {
    prisma = {
      space: { findUnique: jest.fn().mockResolvedValue({ id: 1 }) },
      booking: {
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({ id: 10 }),
      },
    };
    service = new BookingsService(prisma);
  });

  it('creates a booking when there is no overlap', async () => {
    const dto = { spaceId: 1, startTime: future(24), endTime: future(25) };
    await expect(service.create(7, dto)).resolves.toEqual({ id: 10 });
    expect(prisma.booking.create).toHaveBeenCalled();
  });

  it('throws ConflictException when an overlapping booking exists', async () => {
    prisma.booking.findFirst.mockResolvedValue({ id: 99 });
    const dto = { spaceId: 1, startTime: future(24), endTime: future(25) };
    await expect(service.create(7, dto)).rejects.toThrow(ConflictException);
    expect(prisma.booking.create).not.toHaveBeenCalled();
  });

  it('queries only overlapping confirmed bookings on the same space', async () => {
    const start = future(24);
    const end = future(25);
    await service.create(7, { spaceId: 1, startTime: start, endTime: end });
    expect(prisma.booking.findFirst).toHaveBeenCalledWith({
      where: {
        spaceId: 1,
        status: 'CONFIRMED',
        startTime: { lt: end },
        endTime: { gt: start },
      },
    });
  });

  it('rejects an end time before the start time', async () => {
    const dto = { spaceId: 1, startTime: future(25), endTime: future(24) };
    await expect(service.create(7, dto)).rejects.toThrow(BadRequestException);
  });

  it('rejects a booking in the past', async () => {
    const dto = { spaceId: 1, startTime: future(-3), endTime: future(-2) };
    await expect(service.create(7, dto)).rejects.toThrow(BadRequestException);
  });
});
