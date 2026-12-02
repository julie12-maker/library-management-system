import { createContext, useContext, useEffect, useReducer } from 'react';

const STORAGE_KEY = 'readingList';

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (state.some((book) => book.id === action.payload.id)) return state;
      return [...state, action.payload];
    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.payload);
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

function loadList() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  const [list, dispatch] = useReducer(readingListReducer, undefined, loadList);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // storage full or blocked: the list still works in memory
    }
  }, [list]);

  return (
    <ReadingListContext.Provider value={{ list, dispatch }}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) {
    throw new Error('useReadingList must be used inside <ReadingListProvider>');
  }
  return ctx;
}
