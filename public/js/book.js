export const STATUSES = ["Available", "Borrowed", "Reserved"];
export const GENRES = ["Fiction", "Science", "History", "Technology", "Poetry"];
export const TYPES = ["Book", "EBook"];

class LibraryItem {
    #status;

    constructor(id, title, author, genre, status, borrower, addedAt) {
        Object.defineProperty(this, "id", {
            value: Number(id),
            enumerable: true,
        });
        this.title = title;
        this.author = author;
        this.genre = genre;
        this.status = status;
        this.borrower = borrower;
        this.addedAt = addedAt;
    }

    get status() {
        return this.#status;
    }

    set status(value) {
        if (!STATUSES.includes(value)) {
            throw new Error("Invalid status");
        }
        this.#status = value;
    }

    get formattedId() {
        return "BK-" + String(this.id).padStart(3, "0");
    }

    toJSON() {
        return { ...this, status: this.status, type: this.type };
    }
}

export class Book extends LibraryItem {
    get type() {
        return "Book";
    }

    static create(id, data) {
        const { title, author, genre, status, borrower = "", type = "Book" } = data;

        if (
            typeof title !== "string" ||
            typeof author !== "string" ||
            typeof borrower !== "string" ||
            !title.trim() ||
            !author.trim()
        ) {
            throw new Error("Please enter a title and author.");
        }

        if (!GENRES.includes(genre) || !STATUSES.includes(status) || !TYPES.includes(type)) {
            throw new Error("Invalid book details.");
        }

        const BookType = type === "EBook" ? EBook : Book;

        return new BookType(
            id,
            title.trim(),
            author.trim(),
            genre,
            status,
            borrower.trim(),
            data.addedAt ?? new Date().toISOString(),
        );
    }
}

export class EBook extends Book {
    get type() {
        return "EBook";
    }
}

export function filterBooks(books, search = "", status = "All", genre = "All", sort = "newest") {
    const text = search.trim().toLowerCase();
    let result = books.filter((book) => {
        const matchesSearch = [book.title, book.author, book.borrower, book.formattedId].some(
            (value) => value.toLowerCase().includes(text),
        );
        return (
            matchesSearch &&
            (status === "All" || book.status === status) &&
            (genre === "All" || book.genre === genre)
        );
    });

    switch (sort) {
        case "title":
            result.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case "oldest":
            result.sort((a, b) => new Date(a.addedAt) - new Date(b.addedAt) || a.id - b.id);
            break;
        default:
            result.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt) || b.id - a.id);
    }

    return result;
}

export function getStats(books) {
    const stats = { total: books.length, Available: 0, Borrowed: 0, Reserved: 0 };
    for (const book of books) {
        stats[book.status]++;
    }
    return stats;
}

export function updateBook(books, id, data) {
    const index = books.findIndex((book) => book.id === Number(id));
    if (index === -1) {
        throw new Error("Book not found.");
    }

    const original = books[index];
    const updated = Book.create(original.id, { ...original.toJSON(), ...data });
    books.splice(index, 1, updated);
    return updated;
}

export function deleteBook(books, id) {
    const index = books.findIndex((book) => book.id === Number(id));
    if (index !== -1) {
        books.splice(index, 1);
        return true;
    }
    return false;
}
