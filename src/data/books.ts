type BookCopy = {
  title: string;
  role?: string;
  publisher?: string;
  year?: string;
  description?: string;
};

type Book = {
  id: string;
  fa: BookCopy;
  en: BookCopy;
  cover?: string;
  isbn?: string;
  publisherUrl?: string;
};

// Add an entry here when it is ready to appear in both languages.
export const books: readonly Book[] = [];
