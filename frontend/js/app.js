const API_BASE = 'http://localhost:5000';

document.addEventListener('DOMContentLoaded', () => {
    checkLoginStatus();

    // Login form
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        const response = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        if (response.ok) {
            localStorage.setItem('token', 'logged_in'); // Simple token
            localStorage.setItem('role', data.role);
            showMainSection();
            if (data.role === 'admin') {
                document.getElementById('users-btn').style.display = 'inline';
            }
            loadDashboard();
        } else {
            alert(data.error);
        }
    });

    // Register form
    document.getElementById('register-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const role = document.getElementById('reg-role').value;

        const response = await fetch(`${API_BASE}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, role })
        });

        const data = await response.json();
        if (response.ok) {
            alert('Registration successful. Please login.');
            showLoginSection();
        } else {
            alert(data.error);
        }
    });

    // Toggle forms
    document.getElementById('show-register').addEventListener('click', showRegisterSection);
    document.getElementById('show-login').addEventListener('click', showLoginSection);

    // Logout
    document.getElementById('logout-btn').addEventListener('click', async () => {
        await fetch(`${API_BASE}/logout`, {
            method: 'POST',
            credentials: 'include'
        });
        localStorage.clear();
        showLoginSection();
    });

    // Navigation
    document.getElementById('dashboard-btn').addEventListener('click', loadDashboard);
    document.getElementById('books-btn').addEventListener('click', loadBooks);
    document.getElementById('my-books-btn').addEventListener('click', loadMyBooks);
    document.getElementById('users-btn').addEventListener('click', loadUsers);
});

function checkLoginStatus() {
    if (localStorage.getItem('token')) {
        showMainSection();
        loadDashboard();
    } else {
        showLoginSection();
    }
}

function showLoginSection() {
    document.getElementById('login-section').style.display = 'block';
    document.getElementById('register-section').style.display = 'none';
    document.getElementById('main-section').style.display = 'none';
}

function showRegisterSection() {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('register-section').style.display = 'block';
    document.getElementById('main-section').style.display = 'none';
}

function showMainSection() {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('register-section').style.display = 'none';
    document.getElementById('main-section').style.display = 'block';
}

async function loadDashboard() {
    if (localStorage.getItem('role') !== 'admin') {
        document.getElementById('content').innerHTML = '<p>Access denied. Admin only.</p>';
        return;
    }

    const response = await fetch(`${API_BASE}/dashboard`, {
        credentials: 'include'
    });
    const data = await response.json();
    if (response.ok) {
        document.getElementById('content').innerHTML = `
            <h2>Dashboard</h2>
            <p>Total Books: ${data.total_books}</p>
            <p>Issued Books: ${data.issued_books}</p>
            <p>Available Books: ${data.available_books}</p>
        `;
    } else {
        alert(data.error);
    }
}

async function loadBooks() {
    const response = await fetch(`${API_BASE}/books`, {
        credentials: 'include'
    });
    const books = await response.json();
    if (response.ok) {
        let html = '<h2>Books</h2>';
        if (localStorage.getItem('role') === 'admin') {
            html += '<button id="add-book-btn">Add Book</button>';
        }
        html += '<input type="text" id="search" placeholder="Search books...">';
        html += '<table><thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Available</th><th>Actions</th></tr></thead><tbody>';
        books.forEach(book => {
            html += `<tr>
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td>${book.category}</td>
                <td>${book.available_copies}/${book.total_copies}</td>
                <td>`;
            if (localStorage.getItem('role') === 'admin') {
                html += `<button onclick="editBook('${book._id}')">Edit</button>
                         <button onclick="deleteBook('${book._id}')">Delete</button>`;
            } else {
                html += `<button onclick="issueBook('${book._id}')">Issue</button>`;
            }
            html += '</td></tr>';
        });
        html += '</tbody></table>';
        document.getElementById('content').innerHTML = html;

        // Add event listeners
        if (localStorage.getItem('role') === 'admin') {
            document.getElementById('add-book-btn').addEventListener('click', showAddBookForm);
        }
        document.getElementById('search').addEventListener('input', (e) => searchBooks(e.target.value));
    } else {
        alert(data.error);
    }
}

function showAddBookForm() {
    document.getElementById('content').innerHTML = `
        <h2>Add Book</h2>
        <form id="add-book-form">
            <input type="text" id="title" placeholder="Title" required>
            <input type="text" id="author" placeholder="Author" required>
            <input type="text" id="category" placeholder="Category" required>
            <input type="number" id="total_copies" placeholder="Total Copies" required>
            <button type="submit">Add Book</button>
        </form>
    `;

    document.getElementById('add-book-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('title').value;
        const author = document.getElementById('author').value;
        const category = document.getElementById('category').value;
        const total_copies = document.getElementById('total_copies').value;

        const response = await fetch(`${API_BASE}/books`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ title, author, category, total_copies: parseInt(total_copies) })
        });

        const data = await response.json();
        if (response.ok) {
            loadBooks();
        } else {
            alert(data.error);
        }
    });
}

async function editBook(bookId) {
    // For simplicity, not implementing edit form, just alert
    alert('Edit functionality not implemented in this demo.');
}

async function deleteBook(bookId) {
    if (confirm('Are you sure you want to delete this book?')) {
        const response = await fetch(`${API_BASE}/books/${bookId}`, {
            method: 'DELETE',
            credentials: 'include'
        });

        const data = await response.json();
        if (response.ok) {
            loadBooks();
        } else {
            alert(data.error);
        }
    }
}

async function issueBook(bookId) {
    const response = await fetch(`${API_BASE}/issue/${bookId}`, {
        method: 'POST',
        credentials: 'include'
    });

    const data = await response.json();
    if (response.ok) {
        alert('Book issued successfully');
        loadBooks();
    } else {
        alert(data.error);
    }
}

async function searchBooks(query) {
    const response = await fetch(`${API_BASE}/books?search=${query}`, {
        credentials: 'include'
    });
    const books = await response.json();
    // Update table with search results
    let html = '<table><thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Available</th><th>Actions</th></tr></thead><tbody>';
    books.forEach(book => {
        html += `<tr>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td>${book.available_copies}/${book.total_copies}</td>
            <td>`;
        if (localStorage.getItem('role') === 'admin') {
            html += `<button onclick="editBook('${book._id}')">Edit</button>
                     <button onclick="deleteBook('${book._id}')">Delete</button>`;
        } else {
            html += `<button onclick="issueBook('${book._id}')">Issue</button>`;
        }
        html += '</td></tr>';
    });
    html += '</tbody></table>';
    document.querySelector('table').outerHTML = html;
}

async function loadMyBooks() {
    const response = await fetch(`${API_BASE}/transactions`, {
        credentials: 'include'
    });
    const transactions = await response.json();
    if (response.ok) {
        let html = '<h2>My Books</h2><table><thead><tr><th>Book ID</th><th>Issue Date</th><th>Due Date</th><th>Return Date</th><th>Fine</th><th>Actions</th></tr></thead><tbody>';
        transactions.forEach(t => {
            html += `<tr>
                <td>${t.book_id}</td>
                <td>${new Date(t.issue_date).toLocaleDateString()}</td>
                <td>${new Date(t.due_date).toLocaleDateString()}</td>
                <td>${t.return_date ? new Date(t.return_date).toLocaleDateString() : 'Not returned'}</td>
                <td>${t.fine}</td>
                <td>${!t.return_date ? `<button onclick="returnBook('${t._id}')">Return</button>` : ''}</td>
            </tr>`;
        });
        html += '</tbody></table>';
        document.getElementById('content').innerHTML = html;
    } else {
        alert(data.error);
    }
}

async function returnBook(transactionId) {
    const response = await fetch(`${API_BASE}/return/${transactionId}`, {
        method: 'POST',
        credentials: 'include'
    });

    const data = await response.json();
    if (response.ok) {
        alert(`Book returned successfully. Fine: $${data.fine}`);
        loadMyBooks();
    } else {
        alert(data.error);
    }
}

async function loadUsers() {
    const response = await fetch(`${API_BASE}/debug/users`, {
        credentials: 'include'
    });

    const users = await response.json();
    if (response.ok) {
        let html = '<h2>Registered Users</h2><table><thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead><tbody>';
        users.forEach(user => {
            html += `<tr><td>${user.name}</td><td>${user.email}</td><td>${user.role}</td></tr>`;
        });
        html += '</tbody></table>';
        document.getElementById('content').innerHTML = html;
    } else {
        alert('Error loading users');
    }
}