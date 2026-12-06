import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

jest.setTimeout(30000);

describe('Library API (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const stamp = Date.now();
  const email = `e2e-${stamp}@test.com`;
  let token: string;
  let userId: number;
  const bookingIds: number[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      await prisma.booking.deleteMany({ where: { userId: user.id } });
      await prisma.user.delete({ where: { id: user.id } });
    }
    await app.close();
  });

  describe('auth', () => {
    it('registers a user and returns a JWT', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email, name: 'E2E User', password: 'secret123' })
        .expect(201);
      expect(res.body.access_token).toBeDefined();
      token = res.body.access_token;
      const user = await prisma.user.findUnique({ where: { email } });
      userId = user!.id;
      expect(user!.password).not.toBe('secret123');
      expect(user!.role).toBe('PATRON');
    });

    it('rejects a duplicate email with 409', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email, name: 'E2E User', password: 'secret123' })
        .expect(409);
    });

    it('rejects a wrong password with 401', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password: 'wrongpass' })
        .expect(401);
    });

    it('logs in with the right password', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password: 'secret123' })
        .expect(201);
      expect(res.body.access_token).toBeDefined();
    });
  });

  describe('role checks', () => {
    const book = {
      title: 'E2E Book',
      author: 'Tester',
      isbn: '9780000099999',
      totalCopies: 1,
      genreId: 1,
    };

    it('blocks creating a book without a token (401)', () =>
      request(app.getHttpServer()).post('/books').send(book).expect(401));

    it('blocks a PATRON from creating a book (403)', () =>
      request(app.getHttpServer())
        .post('/books')
        .set('Authorization', `Bearer ${token}`)
        .send(book)
        .expect(403));

    it('blocks a PATRON from the admin borrow list (403)', () =>
      request(app.getHttpServer())
        .get('/borrow-requests')
        .set('Authorization', `Bearer ${token}`)
        .expect(403));

    it('blocks a PATRON from viewing all bookings (403)', () =>
      request(app.getHttpServer())
        .get('/bookings')
        .set('Authorization', `Bearer ${token}`)
        .expect(403));

    it('lets anyone list books', () =>
      request(app.getHttpServer()).get('/books').expect(200));
  });

  describe('booking conflicts', () => {
    const day = new Date(Date.now() + 40 * 24 * 60 * 60 * 1000);
    day.setUTCHours(0, 0, 0, 0);
    const at = (h: number) => new Date(day.getTime() + h * 3600 * 1000).toISOString();

    const book = (spaceId: number, from: number, to: number) =>
      request(app.getHttpServer())
        .post('/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({ spaceId, startTime: at(from), endTime: at(to) });

    it('creates a booking', async () => {
      const res = await book(5, 10, 11).expect(201);
      bookingIds.push(res.body.id);
    });

    it('rejects an overlapping booking on the same space (409)', async () => {
      await book(5, 10.5, 11.5).expect(409);
    });

    it('allows a back-to-back booking', async () => {
      const res = await book(5, 11, 12).expect(201);
      bookingIds.push(res.body.id);
    });

    it('allows the same time on a different space', async () => {
      const res = await book(4, 10, 11).expect(201);
      bookingIds.push(res.body.id);
    });

    it('rejects an end time before the start time (400)', async () => {
      await book(5, 14, 13).expect(400);
    });
  });
});
