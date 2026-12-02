import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <h3>{book.title}</h3>
      <p className="book-author">{book.author}</p>
      <p className="book-genre">{book.genre?.name}</p>
      <p className="book-copies">
        {book.availableCopies} of {book.totalCopies} available
      </p>
    </Link>
  );
}
