import { Book, STATUSES, filterBooks, getStats, updateBook, deleteBook } from "./book.js";
import {
    STORAGE_KEY,
    loadBooks,
    saveBooks,
    loadFilters,
    saveFilters,
    getTheme,
    saveTheme,
    fetchSamples,
} from "./storage.js";

const list = document.getElementById("book-list");
const form = document.getElementById("book-form");
const dialog = document.getElementById("book-dialog");
const searchInput = document.getElementById("search-input");
const statusFilter = document.getElementById("status-filter");
const genreFilter = document.getElementById("genre-filter");
const sortFilter = document.getElementById("sort-filter");
const message = document.getElementById("message");
const sampleButton = document.getElementById("sample-button");
const themeButton = document.getElementById("theme-button");

let books = [];
let nextId = 1;
let editingId = null;
let messageTimer;

const notify = function (text, error = false) {
    clearTimeout(messageTimer);
    message.textContent = text;
    message.classList.toggle("error", error);
    messageTimer = setTimeout(() => {
        message.textContent = "";
    }, 5000);
};

function createCell(row, text, className = "") {
    const cell = document.createElement("td");
    cell.textContent = text;
    cell.className = className;
    row.appendChild(cell);
    return cell;
}

function createButton(text, action, className = "") {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.dataset.action = action;
    button.className = className;
    return button;
}

function createRow(book) {
    const row = document.createElement("tr");
    row.dataset.id = book.id;

    createCell(row, book.formattedId, "book-id");

    const titleCell = createCell(row, "", "title-cell");
    const title = createButton(book.title, "edit");
    const type = document.createElement("span");
    type.textContent = book.author + " · " + book.type;
    type.className = "type";
    titleCell.append(title, type);

    const genreCell = createCell(row, "");
    const genre = document.createElement("span");
    genre.textContent = book.genre;
    genre.className = "genre " + book.genre.toLowerCase();
    genreCell.append(genre);

    const statusCell = createCell(row, "");
    const select = document.createElement("select");
    select.className = "status-select";
    select.dataset.status = book.status;
    select.setAttribute("aria-label", "Status of " + book.formattedId);

    for (const status of STATUSES) {
        select.append(new Option(status, status));
    }
    select.value = book.status;
    statusCell.append(select);

    createCell(row, book.borrower || "Nobody");
    createCell(
        row,
        new Date(book.addedAt).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }),
    );

    const actions = createCell(row, "", "actions");
    actions.append(
        createButton("Edit", "edit", "text-button"),
        createButton("Delete", "delete", "text-button delete"),
    );

    return row;
}

function render() {
    const filteredBooks = filterBooks(
        books,
        searchInput.value,
        statusFilter.value,
        genreFilter.value,
        sortFilter.value,
    );

    list.replaceChildren();

    for (const book of filteredBooks) {
        list.appendChild(createRow(book));
    }

    document.getElementById("empty-message").hidden = filteredBooks.length > 0;
    document.getElementById("result-count").textContent =
        "Showing " + filteredBooks.length + " of " + books.length + " books";

    const stats = getStats(books);
    document.getElementById("total-count").textContent = stats.total;
    document.getElementById("available-count").textContent = stats.Available;
    document.getElementById("borrowed-count").textContent = stats.Borrowed;
    document.getElementById("reserved-count").textContent = stats.Reserved;

    document.querySelectorAll(".stat").forEach((button) => {
        const active = button.dataset.status === statusFilter.value;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
    });
}

function saveAndRender() {
    try {
        saveBooks(books, nextId);
    } catch {
        notify("Could not save books to local storage.", true);
        render();
        return false;
    }

    render();
    return true;
}

function filterChanged() {
    try {
        saveFilters({
            search: searchInput.value,
            status: statusFilter.value,
            genre: genreFilter.value,
            sort: sortFilter.value,
        });
    } catch {
        notify("Could not save filters.", true);
    }
    render();
}

function openForm(book = null) {
    form.reset();
    document.getElementById("form-error").textContent = "";
    editingId = book?.id ?? null;
    document.getElementById("dialog-title").textContent = book ? "Edit book" : "New book";

    if (book) {
        for (const [name, value] of Object.entries(book.toJSON())) {
            if (form.elements.namedItem(name)) {
                form.elements.namedItem(name).value = value;
            }
        }
    }

    dialog.showModal();
    form.elements.title.focus();
}

function closeForm() {
    dialog.close();
    editingId = null;
}

async function loadSamples() {
    sampleButton.disabled = true;
    sampleButton.textContent = "Loading...";

    try {
        const samples = await fetchSamples();
        const newBooks = samples.filter(
            (sample) => !books.some((book) => book.title === sample.title),
        );
        const added = newBooks.map((sample, index) => Book.create(nextId + index, sample));

        books.push(...added);
        nextId += added.length;
        if (saveAndRender()) {
            notify(
                added.length
                    ? added.length + " sample books loaded."
                    : "Sample books are already loaded.",
            );
        }
    } catch (error) {
        notify(error.message, true);
    } finally {
        sampleButton.disabled = false;
        sampleButton.textContent = "Load sample books";
    }
}

function setTheme(theme) {
    const dark = theme === "dark";
    document.body.classList.toggle("dark", dark);
    themeButton.textContent = dark ? "Light mode" : "Dark mode";
}

function loadState() {
    let firstVisit = false;
    try {
        const data = loadBooks();
        books = data.books;
        nextId = data.nextId;
        firstVisit = data.firstVisit;
    } catch {
        notify("Saved books could not be loaded.", true);
    }

    try {
        const filters = loadFilters();
        searchInput.value = filters.search ?? "";
        statusFilter.value = filters.status ?? "All";
        genreFilter.value = filters.genre ?? "All";
        sortFilter.value = filters.sort ?? "newest";
    } catch {
        notify("Saved filters could not be loaded.", true);
    }

    setTheme(getTheme());
    render();

    if (firstVisit) {
        loadSamples();
    }
}

document.getElementById("add-button").addEventListener("click", () => openForm());
document.getElementById("cancel-button").addEventListener("click", closeForm);
document.getElementById("close-button").addEventListener("click", closeForm);
sampleButton.addEventListener("click", loadSamples);

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(form));

    try {
        const isNew = editingId === null;
        if (isNew) {
            books.push(Book.create(nextId, data));
            nextId++;
        } else {
            updateBook(books, editingId, data);
        }

        closeForm();
        if (saveAndRender()) {
            notify(isNew ? "Book added." : "Book updated.");
        }
    } catch (error) {
        document.getElementById("form-error").textContent = error.message;
    }
});

list.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = Number(button.closest("tr").dataset.id);
    const book = books.find((item) => item.id === id);
    if (!book) return;

    if (button.dataset.action === "edit") {
        openForm(book);
    } else if (button.dataset.action === "delete") {
        if (confirm("Delete " + book.formattedId + "?")) {
            deleteBook(books, id);
            if (saveAndRender()) {
                notify("Book deleted.");
            }
        }
    }
});

list.addEventListener("change", (event) => {
    if (!event.target.matches(".status-select")) return;

    const id = Number(event.target.closest("tr").dataset.id);
    const book = books.find((item) => item.id === id);

    if (book) {
        book.status = event.target.value;
        if (saveAndRender()) {
            notify("Status updated.");
        }
    }
});

searchInput.addEventListener("input", filterChanged);
statusFilter.addEventListener("change", filterChanged);
genreFilter.addEventListener("change", filterChanged);
sortFilter.addEventListener("change", filterChanged);

document.querySelector(".stats").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-status]");
    if (button) {
        statusFilter.value = button.dataset.status;
        filterChanged();
    }
});

document.getElementById("reset-button").addEventListener("click", () => {
    searchInput.value = "";
    statusFilter.value = "All";
    genreFilter.value = "All";
    sortFilter.value = "newest";
    filterChanged();
});

themeButton.addEventListener("click", () => {
    const theme = document.body.classList.contains("dark") ? "light" : "dark";
    setTheme(theme);
    saveTheme(theme);
});

document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "k" && !dialog.open) {
        event.preventDefault();
        searchInput.focus();
    }
});

window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
        try {
            const data = loadBooks();
            books = data.books;
            nextId = data.nextId;
            render();
        } catch {
            notify("Could not update books from another tab.", true);
        }
    }
});

document.addEventListener("DOMContentLoaded", loadState);
