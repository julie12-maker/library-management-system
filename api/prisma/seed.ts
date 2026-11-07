import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const genres = [
  { name: 'Fiction', slug: 'fiction' },
  { name: 'Science Fiction', slug: 'science-fiction' },
  { name: 'History', slug: 'history' },
  { name: 'Technology', slug: 'technology' },
];

const books = [
  // Fiction
  { title: 'Things Fall Apart', author: 'Chinua Achebe', isbn: '9780385474542', genre: 'fiction', totalCopies: 3 },
  { title: 'Weep Not, Child', author: 'Ngugi wa Thiong\'o', isbn: '9780435908300', genre: 'fiction', totalCopies: 2 },
  { title: 'The Alchemist', author: 'Paulo Coelho', isbn: '9780062315007', genre: 'fiction', totalCopies: 4 },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '9780061120084', genre: 'fiction', totalCopies: 3 },
  { title: 'Half of a Yellow Sun', author: 'Chimamanda Ngozi Adichie', isbn: '9781400095209', genre: 'fiction', totalCopies: 2 },
  // Science Fiction
  { title: 'Dune', author: 'Frank Herbert', isbn: '9780441172719', genre: 'science-fiction', totalCopies: 3 },
  { title: 'Neuromancer', author: 'William Gibson', isbn: '9780441569595', genre: 'science-fiction', totalCopies: 2 },
  { title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin', isbn: '9780441478125', genre: 'science-fiction', totalCopies: 2 },
  { title: 'Foundation', author: 'Isaac Asimov', isbn: '9780553293357', genre: 'science-fiction', totalCopies: 3 },
  // History
  { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780062316110', genre: 'history', totalCopies: 4 },
  { title: 'Guns, Germs, and Steel', author: 'Jared Diamond', isbn: '9780393317558', genre: 'history', totalCopies: 2 },
  { title: 'The Fate of Africa', author: 'Martin Meredith', isbn: '9781610396356', genre: 'history', totalCopies: 2 },
  { title: 'A People\'s History of the United States', author: 'Howard Zinn', isbn: '9780062397348', genre: 'history', totalCopies: 2 },
  // Technology
  { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', genre: 'technology', totalCopies: 3 },
  { title: 'The Pragmatic Programmer', author: 'Andrew Hunt and David Thomas', isbn: '9780135957059', genre: 'technology', totalCopies: 3 },
  { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', isbn: '9781449373320', genre: 'technology', totalCopies: 2 },
  { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', isbn: '9780262046305', genre: 'technology', totalCopies: 2 },
];

async function main() {
  const genreIds: Record<string, number> = {};

  for (const g of genres) {
    const genre = await prisma.genre.upsert({
      where: { slug: g.slug },
      update: {},
      create: g,
    });
    genreIds[g.slug] = genre.id;
  }

  for (const b of books) {
    await prisma.book.upsert({
      where: { isbn: b.isbn },
      update: {},
      create: {
        title: b.title,
        author: b.author,
        isbn: b.isbn,
        totalCopies: b.totalCopies,
        availableCopies: b.totalCopies,
        genreId: genreIds[b.genre],
      },
    });
  }

  console.log(`Seeded ${genres.length} genres and ${books.length} books.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
