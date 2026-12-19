import { Book } from "./book.js";

export const STORAGE_KEY = "libraryData";
const FILTER_KEY = "libraryFilters";

export function loadBooks() {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
        return { books: [], nextId: 1, firstVisit: true };
    }

    const data = JSON.parse(saved);
    const books = data.books.map((item) => Book.create(item.id, item));

    return { books, nextId: data.nextId, firstVisit: false };
}

export function saveBooks(books, nextId) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ books, nextId }));
}

export function saveFilters(filters) {
    sessionStorage.setItem(FILTER_KEY, JSON.stringify(filters));
}

export function loadFilters() {
    return JSON.parse(sessionStorage.getItem(FILTER_KEY) || "{}");
}

export function getTheme() {
    const cookie = document.cookie.split("; ").find((item) => item.startsWith("libraryTheme="));
    return cookie ? decodeURIComponent(cookie.split("=")[1]) : "light";
}

export function saveTheme(theme) {
    document.cookie =
        "libraryTheme=" + encodeURIComponent(theme) + "; max-age=604800; path=/; SameSite=Lax";
}

export async function fetchSamples() {
    const response = await fetch(new URL("../sample-books.json", import.meta.url));

    if (!response.ok) {
        throw new Error("Could not load the sample books.");
    }

    return await response.json();
}
