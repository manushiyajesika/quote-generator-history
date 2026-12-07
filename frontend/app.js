const API_BASE = 'https://quote-generator-history-27g5.onrender.com';

const topics = ['Work', 'General', 'Growth', 'Focus'];
let currentTopicIndex = 0;

const quotesByTopic = {
  Work: [
    { text: 'Focus on being productive instead of busy.', author: 'Tim Ferriss', topic: 'Work' },
    { text: 'Action is the foundational key to all success.', author: 'Pablo Picasso', topic: 'Work' },
    { text: 'Done is better than perfect.', author: 'Sheryl Sandberg', topic: 'Work' }
  ],
  General: [
    { text: 'Small progress every day adds up to big results.', author: 'Anonymous', topic: 'General' },
    { text: 'Start where you are, use what you have, and do what you can.', author: 'Arthur Ashe', topic: 'General' }
  ],
  Growth: [
    { text: 'Growth begins at the end of your comfort zone.', author: 'Neale Donald Walsch', topic: 'Growth' },
    { text: 'Every expert was once a beginner.', author: 'Helen Hayes', topic: 'Growth' }
  ],
  Focus: [
    { text: 'Where focus goes, energy flows.', author: 'Tony Robbins', topic: 'Focus' },
    { text: 'Simplicity is about subtracting the obvious and adding the meaningful.', author: 'John Maeda', topic: 'Focus' }
  ]
};

let currentQuote = quotesByTopic.Work[0];

function getActiveTopic() {
  const select = document.querySelector('select');
  if (select && select.value && quotesByTopic[select.value]) {
    return select.value;
  }
  return topics[currentTopicIndex] || 'Work';
}

function updateTopicBadge(topicName) {
  const select = document.querySelector('select');
  if (select && Array.from(select.options).some((o) => o.value === topicName)) {
    select.value = topicName;
  }

  const candidates = Array.from(document.querySelectorAll('button, span, div, label'));
  candidates.forEach((el) => {
    if (el.children.length === 0) {
      const txt = el.textContent.trim();
      if (txt === 'Topic' || topics.includes(txt)) {
        if (el.tagName === 'BUTTON' || txt === 'Topic' || topics.includes(txt)) {
          el.textContent = topicName;
        }
      }
    }
  });
}

function renderQuote(quoteObj) {
  currentQuote = quoteObj;

  const textEl =
    document.getElementById('quote-text') ||
    document.getElementById('quote') ||
    document.querySelector('.quote-text') ||
    document.querySelector('.quote');

  const authorEl =
    document.getElementById('quote-author') ||
    document.getElementById('author') ||
    document.querySelector('.quote-author') ||
    document.querySelector('.author');

  if (textEl) textEl.textContent = `"${quoteObj.text}"`;
  if (authorEl) authorEl.textContent = `— ${quoteObj.author}`;

  if (!textEl || !authorEl) {
    const els = Array.from(document.querySelectorAll('p, blockquote, h2, h3, h4, div, span'));
    for (const el of els) {
      if (el.children.length === 0) {
        const t = el.textContent.trim();
        if (!textEl && (t.includes("Click 'New Quote' to start.") || t.startsWith('"'))) {
          el.textContent = `"${quoteObj.text}"`;
        }
        if (!authorEl && (t === '-Author' || t === '— Author' || t.startsWith('— ') || t.startsWith('- '))) {
          el.textContent = `— ${quoteObj.author}`;
        }
      }
    }
  }
}

function handleTopicClick() {
  currentTopicIndex = (currentTopicIndex + 1) % topics.length;
  const nextTopic = topics[currentTopicIndex];
  updateTopicBadge(nextTopic);
  handleNewQuote();
}

function handleNewQuote() {
  const topic = getActiveTopic();
  updateTopicBadge(topic);
  const pool = quotesByTopic[topic] || quotesByTopic.Work;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  renderQuote({ ...picked, topic });
}

function handleCopyQuote() {
  const payload = `"${currentQuote.text}" — ${currentQuote.author}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(payload).catch(() => {});
  }
  alert('Quote copied!');
}

function findFavoritesContainer() {
  const direct =
    document.getElementById('favorites-list') ||
    document.getElementById('favorites') ||
    document.getElementById('saved-favorites') ||
    document.querySelector('.favorites-list') ||
    document.querySelector('.favorites');
  if (direct) return direct;

  const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, div, p'));
  const favHeading = headings.find((el) =>
    el.textContent.trim().toLowerCase().includes('saved favorites history')
  );
  if (favHeading && favHeading.parentElement) {
    const siblingList = favHeading.parentElement.querySelector('ul, ol, div:last-child');
    if (siblingList && siblingList !== favHeading) return siblingList;
  }
  return document.querySelector('ul');
}

async function loadFavorites() {
  const container = findFavoritesContainer();
  if (!container) return;

  try {
    const res = await fetch(`${API_BASE}/api/favorites`);
    if (!res.ok) return;
    const raw = await res.json();
    const items = Array.isArray(raw) ? raw : raw.favorites || [];

    container.innerHTML = '';
    items.forEach((item) => {
      const quoteText = item.text || item.quote || '';
      const author = item.author || 'Anonymous';
      const topic = item.topic || 'General';

      const card = document.createElement('div');
      card.style.display = 'flex';
      card.style.justifyContent = 'space-between';
      card.style.alignItems = 'center';
      card.style.gap = '12px';
      card.style.marginBottom = '10px';

      const textSpan = document.createElement('span');
      textSpan.innerHTML = `"${quoteText}" — <strong>${author}</strong> (${topic})`;

      const delBtn = document.createElement('button');
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async () => {
        if (!item.id) return;
        await fetch(`${API_BASE}/api/favorites/${item.id}`, { method: 'DELETE' });
        loadFavorites();
      });

      card.appendChild(textSpan);
      card.appendChild(delBtn);
      container.appendChild(card);
    });
  } catch (err) {
    console.error('Failed to load favorites:', err);
  }
}

async function handleSaveFavorite() {
  try {
    const res = await fetch(`${API_BASE}/api/favorites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: currentQuote.text,
        author: currentQuote.author,
        topic: getActiveTopic()
      })
    });
    if (res.ok) {
      await loadFavorites();
    }
  } catch (err) {
    console.error('Failed to save favorite:', err);
  }
}

function attachListeners() {
  const select = document.querySelector('select');
  if (select) {
    select.addEventListener('change', handleNewQuote);
  }

  document.querySelectorAll('button').forEach((btn) => {
    const label = btn.textContent.trim().toLowerCase();
    if (label === 'new quote' || label.includes('new quote')) {
      btn.addEventListener('click', handleNewQuote);
    } else if (label === 'topic' || topics.some((t) => t.toLowerCase() === label)) {
      btn.addEventListener('click', handleTopicClick);
    } else if (label.includes('copy')) {
      btn.addEventListener('click', handleCopyQuote);
    } else if (label.includes('save')) {
      btn.addEventListener('click', handleSaveFavorite);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  attachListeners();
  loadFavorites();
});