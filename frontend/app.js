const API_BASE = 'https://quote-generator-history-27g5.onrender.com';

const quotesByTopic = {
  Work: [
    { text: 'Focus on being productive instead of busy.', author: 'Tim Ferriss', topic: 'Work' },
    { text: 'Action is the foundational key to all success.', author: 'Pablo Picasso', topic: 'Work' },
    { text: 'Done is better than perfect.', author: 'Sheryl Sandberg', topic: 'Work' }
  ],
  General: [
    { text: 'Small progress every day adds up to big results.', author: 'Anonymous', topic: 'General' },
    { text: 'Start where you are, use what you have, and do what you can.', author: 'Arthur Ashe', topic: 'General' },
    { text: 'Clarity comes from taking the next simple step.', author: 'Anonymous', topic: 'General' }
  ]
};

let currentQuote = quotesByTopic.Work[0];

function getSelectedTopic() {
  const select = document.querySelector('select');
  if (select && select.value && quotesByTopic[select.value]) {
    return select.value;
  }
  return 'Work';
}

function showQuote(quoteObj) {
  currentQuote = quoteObj;
  const pageText = document.body.innerText;

  // Try common IDs or classes first
  const textEl =
    document.getElementById('quote') ||
    document.getElementById('quote-text') ||
    document.querySelector('.quote-text') ||
    document.querySelector('.quote');

  const authorEl =
    document.getElementById('author') ||
    document.getElementById('quote-author') ||
    document.querySelector('.quote-author') ||
    document.querySelector('.author');

  if (textEl) textEl.textContent = `"${quoteObj.text}"`;
  if (authorEl) authorEl.textContent = `— ${quoteObj.author}`;

  // Fallback: update placeholder text if no specific ID was found
  if (!textEl || !authorEl) {
    const candidates = Array.from(document.querySelectorAll('p, blockquote, h2, h3, div, span'));
    for (const el of candidates) {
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

  if (!pageText) return;
}

function handleNewQuote() {
  const topic = getSelectedTopic();
  const list = quotesByTopic[topic] || quotesByTopic.General;
  const randomItem = list[Math.floor(Math.random() * list.length)];
  showQuote(randomItem);
}

function handleCopyQuote() {
  const textToCopy = `"${currentQuote.text}" — ${currentQuote.author}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(textToCopy).catch(() => {});
  }
  alert('Quote copied!');
}

async function renderFavorites() {
  const container =
    document.getElementById('favorites') ||
    document.getElementById('favorites-list') ||
    document.querySelector('.favorites-list') ||
    document.querySelector('#saved-favorites') ||
    document.querySelector('ul');

  try {
    const res = await fetch(`${API_BASE}/api/favorites`);
    if (!res.ok) return;
    const data = await res.json();
    const items = Array.isArray(data) ? data : data.favorites || [];

    if (!container || items.length === 0) return;

    container.innerHTML = '';
    items.forEach((item) => {
      const row = document.createElement('div');
      row.style.marginBottom = '10px';

      const span = document.createElement('span');
      span.textContent = `"${item.text || item.quote}" — ${item.author || 'Unknown'} (${item.topic || 'General'}) `;

      const delBtn = document.createElement('button');
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async () => {
        if (!item.id) return;
        await fetch(`${API_BASE}/api/favorites/${item.id}`, { method: 'DELETE' });
        renderFavorites();
      });

      row.appendChild(span);
      row.appendChild(delBtn);
      container.appendChild(row);
    });
  } catch (err) {
    console.error('Error loading favorites:', err);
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
        topic: getSelectedTopic()
      })
    });
    if (res.ok) {
      alert('Saved to favorites!');
      renderFavorites();
    }
  } catch (err) {
    console.error('Error saving favorite:', err);
  }
}

function wireAllButtons() {
  const buttons = Array.from(document.querySelectorAll('button'));
  buttons.forEach((btn) => {
    const label = btn.textContent.trim().toLowerCase();
    if (label.includes('new quote')) {
      btn.addEventListener('click', handleNewQuote);
    } else if (label.includes('copy')) {
      btn.addEventListener('click', handleCopyQuote);
    } else if (label.includes('save')) {
      btn.addEventListener('click', handleSaveFavorite);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  wireAllButtons();
  renderFavorites();
});