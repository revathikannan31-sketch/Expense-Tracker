'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const expenseForm = document.getElementById('expense-form');
    const expenseList = document.getElementById('expense-list');
    const noExpensesMessage = document.getElementById('no-expenses-message');
    
    // Form inputs
    const noteInput = document.getElementById('note');
    const amountInput = document.getElementById('amount');
    const categoryInput = document.getElementById('category');
    const dateInput = document.getElementById('date');

    // Load expenses from localStorage or initialize as an empty array
    let expenses = JSON.parse(localStorage.getItem('expenses')) || [];

    // Function to save expenses to localStorage
    const saveExpenses = () => {
        localStorage.setItem('expenses', JSON.stringify(expenses));
    };

    // Function to render expenses to the UI
    const renderExpenses = () => {
        // Clear the current list
        expenseList.innerHTML = '';

        if (expenses.length === 0) {
            noExpensesMessage.classList.remove('hidden');
        } else {
            noExpensesMessage.classList.add('hidden');
        }
        
        // Sort expenses by date (most recent first)
        const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedExpenses.forEach(expense => {
            const li = document.createElement('li');
            li.className = 'bg-white p-4 rounded-lg shadow-sm flex items-center justify-between animate-fade-in';
            li.dataset.id = expense.id;

            const categoryColors = {
                Personal: 'bg-sky-100 text-sky-800',
                School: 'bg-amber-100 text-amber-800',
                Other: 'bg-slate-100 text-slate-800'
            };

            const formattedDate = new Date(expense.date).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            li.innerHTML = `
                <div class="flex-grow">
                    <p class="font-bold text-slate-800">${expense.note}</p>
                    <div class="flex items-center text-sm text-slate-500 mt-1">
                       <span class="font-semibold px-2 py-0.5 rounded-full text-xs ${categoryColors[expense.category] || categoryColors['Other']}">${expense.category}</span>
                       <span class="mx-2">•</span>
                       <span>${formattedDate}</span>
                    </div>
                </div>
                <div class="flex items-center">
                    <p class="font-bold text-lg text-red-600 mr-4">-$${parseFloat(expense.amount).toFixed(2)}</p>
                    <button class="delete-btn text-slate-400 hover:text-red-500 transition-colors" data-id="${expense.id}">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            `;
            expenseList.appendChild(li);
        });
    };

    // Handle form submission
    expenseForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const newExpense = {
            id: crypto.randomUUID(),
            note: noteInput.value,
            amount: amountInput.value,
            category: categoryInput.value,
            date: dateInput.value,
        };

        expenses.push(newExpense);
        saveExpenses();
        renderExpenses();
        expenseForm.reset();
        setDefaultDate(); // Reset date to today after submission
    });

    // Handle delete button clicks using event delegation
    expenseList.addEventListener('click', (e) => {
        if (e.target.closest('.delete-btn')) {
            const idToDelete = e.target.closest('.delete-btn').dataset.id;
            expenses = expenses.filter(expense => expense.id !== idToDelete);
            saveExpenses();
            renderExpenses();
        }
    });

    // Function to set the date input to today by default
    const setDefaultDate = () => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
        const dd = String(today.getDate()).padStart(2, '0');
        dateInput.value = `${yyyy}-${mm}-${dd}`;
    };

    // Initial setup
    setDefaultDate();
    renderExpenses();
});
