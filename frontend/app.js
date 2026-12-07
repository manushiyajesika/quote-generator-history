const API_BASE = 'https://quote-generator-history-27g5.onrender.com';

const quotes = [
  { text: 'Small progress every day adds up to big results.', author: 'Anonymous', topic: 'Growth' },
  { text: 'Consistency beats intensity when building something lasting.', author: 'Anonymous', topic: 'Focus' },
  { text: 'Start where you are, use what you have, and do what you can.', author: 'Arthur Ashe', topic: 'Action' },
  { text: 'Clarity comes from taking the next simple step.', author: 'Anonymous', topic: 'Mindset' }
];

const quoteTextEl = document.getElementById('quote-text') || document.querySelector('.quote-text');
const quoteAuthorEl = document.getElementById('quote-author') || document.querySelector('.quote-author');
const quoteTopicEl = document.getElementById('quote-topic') || document.querySelector('.quote-topic');
const favoritesListEl = document.getElementById('favorites-list') || document.querySelector('.favorites-list');

let currentQuote = quotes[0];

function renderCurrentQuote() {
  if (quoteTextEl) quoteTextEl.textContent = `"${currentQuote.text}"`;
  if (quoteAuthorEl) quoteAuthorEl.textContent = `— ${currentQuote.author}`;
  if (quoteTopicEl) quoteTopicEl.textContent = currentQuote.topic;
}

function generateQuote() {
  const nextIndex = Math.floor(Math.random() * quotes.length);
  currentQuote = quotes[nextIndex];
  renderCurrentQuote();
}

async function loadFavorites() {
  if (!favoritesListEl) return;
  try {
    const res = await fetch(`${API_BASE}/api/favorites`);
    const items = await res.json();
    favoritesListEl.innerHTML = '';

    items.forEach((item) => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span>"${item.text}" — <strong>${item.author}</strong> (${item.topic})</span>
        <button onclick="deleteFavorite(${item.id})">Delete</button>
      `;
      favoritesListEl.appendChild(li);
    });
  } catch (err) {
    console.error('Failed to load favorites:', err);
  }
}

async function saveFavorite() {
  try {
    const res = await fetch(`${API_BASE}/api/favorites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(currentQuote)
    });
    if (res.ok) {
      await loadFavorites();
    }
  } catch (err) {
    console.error('Failed to save favorite:', err);
  }
}

async function deleteFavorite(id) {
  try {
    const res = await fetch(`${API_BASE}/api/favorites/${id}`, {
      method: 'DELETE'
    });
    if (res.ok) {
      await loadFavorites();
    }
  } catch (err) {
    console.error('Failed to delete favorite:', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderCurrentQuote();
  loadFavorites();
});