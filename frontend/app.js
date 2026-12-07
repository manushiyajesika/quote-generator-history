import { FALLBACK_QUOTES } from './data/fallbackQuotes.js';

const BACKEND_URL = 'http://localhost:5000/api/favorites';
const PUBLIC_API_URL = 'https://dummyjson.com/quotes/random';

const topicSelect = document.getElementById('topicSelect');
const newQuoteBtn = document.getElementById('newQuoteBtn');
const copyBtn = document.getElementById('copyBtn');
const saveBtn = document.getElementById('saveBtn');

const quoteSource = document.getElementById('quoteSource');
const quoteTopic = document.getElementById('quoteTopic');
const quoteText = document.getElementById('quoteText');
const quoteAuthor = document.getElementById('quoteAuthor');
const favoritesList = document.getElementById('favoritesList');

let currentQuote = null;

// 1. Get a quote from the local fallback dataset (filtered by topic if selected)
function getFallbackQuote(selectedTopic) {
  const pool =
    selectedTopic === 'All'
      ? FALLBACK_QUOTES
      : FALLBACK_QUOTES.filter((q) => q.topic === selectedTopic);

  const list = pool.length > 0 ? pool : FALLBACK_QUOTES;
  const randomIndex = Math.floor(Math.random() * list.length);
  return { ...list[randomIndex], source: 'Local Fallback Data' };
}

// 2. Fetch quote from public API, with automatic fallback on error or topic filter
async function fetchQuote() {
  const selectedTopic = topicSelect.value;
  quoteSource.textContent = 'Fetching...';

  // If user chose a specific topic from the fallback dataset, serve from local dataset
  if (selectedTopic !== 'All') {
    displayQuote(getFallbackQuote(selectedTopic));
    return;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const response = await fetch(PUBLIC_API_URL, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) throw new Error('API response error');

    const data = await response.json();
    displayQuote({
      text: data.quote,
      author: data.author,
      topic: 'General',
      source: 'Public API'
    });
  } catch (error) {
    // API failed or timed out -> use local 80-item fallback dataset
    displayQuote(getFallbackQuote('All'));
  }
}

// 3. Display quote on screen
function displayQuote(quote) {
  currentQuote = quote;
  quoteSource.textContent = quote.source;
  quoteTopic.textContent = quote.topic;
  quoteText.textContent = `"${quote.text}"`;
  quoteAuthor.textContent = `— ${quote.author}`;
}

// 4. Copy quote to clipboard
async function copyToClipboard(text, author, buttonEl) {
  const formatted = `"${text}" — ${author}`;
  try {
    await navigator.clipboard.writeText(formatted);
    const originalText = buttonEl.textContent;
    buttonEl.textContent = 'Copied!';
    setTimeout(() => {
      buttonEl.textContent = originalText;
    }, 1500);
  } catch {
    alert('Failed to copy quote.');
  }
}

// 5. Save current quote to backend database
async function saveFavorite() {
  if (!currentQuote) return;

  try {
    const response = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: currentQuote.text,
        author: currentQuote.author,
        topic: currentQuote.topic
      })
    });

    if (!response.ok) throw new Error('Failed to save');
    loadFavorites();
  } catch (error) {
    alert('Could not save favorite. Make sure your backend server is running!');
  }
}

// 6. Load and render saved favorites from backend database
async function loadFavorites() {
  try {
    const response = await fetch(BACKEND_URL);
    const favorites = await response.json();

    favoritesList.innerHTML = '';

    if (favorites.length === 0) {
      favoritesList.innerHTML = '<li>No favorite quotes saved yet.</li>';
      return;
    }

    favorites.forEach((fav) => {
      const li = document.createElement('li');
      li.className = 'favorite-item';

      li.innerHTML = `
        <div>
          <p>"${fav.text}"</p>
          <small>— ${fav.author} (${fav.topic || 'General'})</small>
        </div>
        <div class="fav-actions">
          <button class="copy-small-btn">Copy</button>
          <button class="delete-btn">Delete</button>
        </div>
      `;

      li.querySelector('.copy-small-btn').addEventListener('click', (e) => {
        copyToClipboard(fav.text, fav.author, e.target);
      });

      li.querySelector('.delete-btn').addEventListener('click', async () => {
        await fetch(`${BACKEND_URL}/${fav.id}`, { method: 'DELETE' });
        loadFavorites();
      });

      favoritesList.appendChild(li);
    });
  } catch (error) {
    favoritesList.innerHTML =
      '<li>Unable to load favorites. Is the backend server running on port 5000?</li>';
  }
}

// Event Listeners
newQuoteBtn.addEventListener('click', fetchQuote);
topicSelect.addEventListener('change', fetchQuote);
copyBtn.addEventListener('click', () => {
  if (currentQuote) copyToClipboard(currentQuote.text, currentQuote.author, copyBtn);
});
saveBtn.addEventListener('click', saveFavorite);

// Initial load
fetchQuote();
loadFavorites();