import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { clearToken, getRole, getToken } from '../auth.js';

export default function Navbar() {
  const { list, dispatch } = useReadingList();
  const navigate = useNavigate();
  useLocation(); // re-render on navigation so the login state stays fresh
  const loggedIn = Boolean(getToken());

  function logout() {
    clearToken();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">Library</Link>

      <div className="nav-links">
        <Link to="/book-space">Book a space</Link>
        {getRole() === "LIBRARIAN" && (
          <>
            <Link to="/admin/borrow-requests">Admin: Requests</Link>
            <Link to="/admin/bookings">Admin: Bookings</Link>
            <Link to="/admin/books">Admin: Books</Link>
          </>
        )}
        <Link to="/reading-list" className="nav-count">Reading list: {list.length}</Link>
        {list.length > 0 && (
          <button
            type="button"
            className="nav-button"
            onClick={() => dispatch({ type: 'CLEAR_LIST' })}
          >
            Clear
          </button>
        )}
        {loggedIn ? (
          <button type="button" className="nav-button" onClick={logout}>
            Log out
          </button>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
