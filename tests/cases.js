import assert from "node:assert/strict";
import { Book, EBook, filterBooks, getStats, updateBook, deleteBook } from "../public/js/book.js";

const data = {
    title: "Clean Code",
    author: "Robert C. Martin",
    genre: "Technology",
    status: "Available",
    borrower: "",
    type: "Book",
};

export function runTests(test) {
    test("creates a book with correct details", () => {
        const book = Book.create(1, data);
        assert.equal(book.formattedId, "BK-001");
        assert.equal(book.title, "Clean Code");
        assert.equal(book.status, "Available");
        assert.equal(book.type, "Book");
    });

    test("creates an e-book", () => {
        const book = Book.create(2, { ...data, type: "EBook" });
        assert.ok(book instanceof Book);
        assert.ok(book instanceof EBook);
        assert.equal(book.type, "EBook");
    });

    test("rejects an empty title", () => {
        assert.throws(() => Book.create(1, { ...data, title: " " }));
    });

    test("rejects an invalid genre", () => {
        assert.throws(() => Book.create(1, { ...data, genre: "Cooking" }));
    });

    test("changes status and rejects invalid statuses", () => {
        const book = Book.create(1, data);
        book.status = "Borrowed";
        assert.equal(book.status, "Borrowed");
        assert.throws(() => {
            book.status = "Lost";
        });
    });

    test("filters by text, status and genre", () => {
        const books = [
            Book.create(1, data),
            Book.create(2, {
                ...data,
                title: "1984",
                author: "George Orwell",
                genre: "Fiction",
                status: "Borrowed",
                borrower: "Nino",
            }),
        ];
        assert.deepEqual(
            filterBooks(books, "ORWELL", "Borrowed", "Fiction").map((book) => book.id),
            [2],
        );
        assert.equal(filterBooks(books, "nino").length, 1);
        assert.equal(filterBooks(books, "BK-001")[0].id, 1);
        assert.equal(filterBooks(books, "missing").length, 0);
    });

    test("sorts by title", () => {
        const books = [
            Book.create(1, { ...data, title: "Sapiens" }),
            Book.create(2, { ...data, title: "1984" }),
        ];
        assert.equal(filterBooks(books, "", "All", "All", "title")[0].id, 2);
        assert.equal(books[0].id, 1);
    });

    test("calculates library statistics", () => {
        const books = [Book.create(1, data), Book.create(2, { ...data, status: "Reserved" })];
        assert.deepEqual(getStats(books), { total: 2, Available: 1, Borrowed: 0, Reserved: 1 });
    });

    test("updates a book without changing its ID or added date", () => {
        const books = [Book.create(1, data)];
        const date = books[0].addedAt;
        updateBook(books, 1, { title: "Clean Architecture", type: "EBook" });
        assert.equal(books[0].id, 1);
        assert.equal(books[0].addedAt, date);
        assert.equal(books[0].title, "Clean Architecture");
        assert.equal(books[0].type, "EBook");
    });

    test("deletes an existing book", () => {
        const books = [Book.create(1, data)];
        assert.equal(deleteBook(books, 1), true);
        assert.equal(books.length, 0);
        assert.equal(deleteBook(books, 2), false);
    });

    test("restores a book from JSON", () => {
        const book = Book.create(1, { ...data, status: "Borrowed", type: "EBook" });
        const saved = JSON.parse(JSON.stringify(book));
        const restored = Book.create(saved.id, saved);
        assert.equal(restored.status, "Borrowed");
        assert.equal(restored.type, "EBook");
        assert.equal(restored.id, 1);
    });
}
