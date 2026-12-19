import chalk from "chalk";
import { readFile } from "node:fs/promises";

enum Status {
    Available = "Available",
    Borrowed = "Borrowed",
    Reserved = "Reserved",
}

type Genre = "Fiction" | "Science" | "History" | "Technology" | "Poetry";
type BookType = "Book" | "EBook";
type Color = (text: string) => string;
type GenreCount = [Genre, number];

interface SampleBook {
    title: string;
    author: string;
    genre: Genre;
    status: Status;
    borrower: string;
    type: BookType;
    addedAt: string;
}

function isSampleBook(value: unknown): value is SampleBook {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const book = value as Record<string, unknown>;
    return (
        typeof book.title === "string" &&
        typeof book.author === "string" &&
        Object.values(Status).includes(book.status as Status)
    );
}

function countBy<T>(items: T[], getKey: (item: T) => string): Record<string, number> {
    const result: Record<string, number> = {};
    for (const item of items) {
        const key = getKey(item);
        result[key] = (result[key] ?? 0) + 1;
    }
    return result;
}

function assertNever(value: never): never {
    throw new Error("Unknown status: " + value);
}

function getColor(status: Status): Color {
    switch (status) {
        case Status.Available:
            return chalk.green;
        case Status.Borrowed:
            return chalk.blue;
        case Status.Reserved:
            return chalk.yellow;
        default:
            return assertNever(status);
    }
}

function printLine(text: string, color: Color = chalk.white): void {
    console.log(color(text));
}

const data: unknown = JSON.parse(
    await readFile(new URL("../public/sample-books.json", import.meta.url), "utf8"),
);

if (!Array.isArray(data)) {
    throw new Error("Sample books must be an array.");
}

const books: SampleBook[] = data.filter(isSampleBook);
const statuses = countBy(books, (book) => book.status);
const genres = Object.entries(countBy(books, (book) => book.genre)) as GenreCount[];

printLine("Sample books: " + books.length, chalk.bold);

for (const status of Object.values(Status)) {
    printLine(status + ": " + (statuses[status] ?? 0), getColor(status));
}

if (genres.length > 0) {
    const [genre, count]: GenreCount = genres.sort((a, b) => b[1] - a[1])[0];
    printLine("Most popular genre: " + genre + " (" + count + ")", chalk.magenta);
}
