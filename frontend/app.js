const API_BASE = 'https://quote-generator-history-27g5.onrender.com';

const fallbackQuotes = {
  Work: [
    { text: 'Focus on being productive instead of busy.', author: 'Tim Ferriss', topic: 'Work' },
    { text: 'Action is the foundational key to all success.', author: 'Pablo Picasso', topic: 'Work' },
    { text: 'Done is better than perfect.', author: 'Sheryl Sandberg', topic: 'Work' },
    { text: 'The way to get started is to quit talking and begin doing.', author: 'Walt Disney', topic: 'Work' },
    { text: 'Amateurs sit and wait for inspiration, the rest of us just get up and go to work.', author: 'Stephen King', topic: 'Work' }
  ],
  Creative: [
    { text: 'Creativity is intelligence having fun.', author: 'Albert Einstein', topic: 'Creative' },
    { text: 'You cannot use up creativity. The more you use, the more you have.', author: 'Maya Angelou', topic: 'Creative' },
    { text: 'Creativity takes courage.', author: 'Henri Matisse', topic: 'Creative' },
    { text: 'Imagination is the beginning of creation.', author: 'George Bernard Shaw', topic: 'Creative' },
    { text: 'Every artist was first an amateur.', author: 'Ralph Waldo Emerson', topic: 'Creative' }
  ],
  Learning: [
    { text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.', author: 'Mahatma Gandhi', topic: 'Learning' },
    { text: 'Tell me and I forget. Teach me and I may remember. Involve me and I learn.', author: 'Benjamin Franklin', topic: 'Learning' },
    { text: 'The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice.', author: 'Brian Herbert', topic: 'Learning' },
    { text: 'Anyone who stops learning is old, whether at twenty or eighty.', author: 'Henry Ford', topic: 'Learning' },
    { text: 'Learning never exhausts the mind.', author: 'Leonardo da Vinci', topic: 'Learning' }
  ]
};

// Keep a shuffled queue per topic so quotes do not repeat until all are seen
const queueByTopic = {};
let activeTopic = 'Work';
let currentQuote = fallbackQuotes.Work[0];

function getAvailableTopics() {
  const select = document.querySelector('select');
  const fromSelect = select
    ? Array.from(select.options)
        .map((opt) => (opt.value || opt.textContent).trim())
        .filter((v) => v && v.toLowerCase() !== 'topic' && v.toLowerCase() !== 'all')
    : [];

  const merged = [...new Set([...fromSelect, ...Object.keys(fallbackQuotes)])];
  return merged.length > 0 ? merged : ['Work', 'Creative', 'Learning'];
}

function getPoolForTopic(topic) {
  if (fallbackQuotes[topic] && fallbackQuotes[topic].length > 0) {
    return fallbackQuotes[topic];
  }
  return [
    { text: `Stay curious and keep building in ${topic}.`, author: 'Anonymous', topic },
    { text: `Consistent practice turns effort into mastery in ${topic}.`, author: 'Anonymous', topic },
    { text: `Small steps every day create lasting progress in ${topic}.`, author: 'Anonymous', topic },
    { text: `Clarity grows when you start before feeling ready.`, author: 'Anonymous', topic }
  ];
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getNextNonRepeatingQuote(topic) {
  const pool = getPoolForTopic(topic);

  if (!queueByTopic[topic] || queueByTopic[topic].length === 0) {
    let nextQueue = shuffleArray(pool);
    // Avoid showing the exact same quote twice right across a reshuffle
    if (nextQueue.length > 1 && nextQueue[nextQueue.length - 1].text === currentQuote.text) {
      nextQueue.reverse();
    }
    queueByTopic[topic] = nextQueue;
  }

  const picked = queueByTopic[topic].pop();
  return { ...picked, topic };
}

function syncTopicControls(topic) {
  activeTopic = topic;

  const select = document.querySelector('select');
  if (select) {
    const matchingOption = Array.from(select.options).find(
      (opt) =>
        opt.value.toLowerCase() === topic.toLowerCase() ||
        opt.textContent.trim().toLowerCase() === topic.toLowerCase()
    );
    if (matchingOption) {
      select.value = matchingOption.value;
    }
  }

  const allTopicsLower = new Set(getAvailableTopics().map((t) => t.toLowerCase()));
  document.querySelectorAll('button, span, div, label').forEach((el) => {
    if (el.children.length === 0) {
      const txt = el.textContent.trim();
      if (txt === 'Topic' || allTopicsLower.has(txt.toLowerCase())) {
        if (txt !== 'Topic') {
          el.textContent = topic;
        }
      }
    }
  });
}

function displayQuote(quoteObj) {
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
    const nodes = Array.from(document.querySelectorAll('p, blockquote, h1, h2, h3, h4, div, span'));
    for (const node of nodes) {
      if (node.children.length === 0) {
        const t = node.textContent.trim();
        if (!textEl && (t.includes("Click 'New Quote' to start.") || t.startsWith('"'))) {
          node.textContent = `"${quoteObj.text}"`;
        }
        if (
          !authorEl &&
          (t === '-Author' || t === '— Author' || t.startsWith('— ') || t.startsWith('- '))
        ) {
          node.textContent = `— ${quoteObj.author}`;
        }
      }
    }
  }
}

function handleTopicDropdownChange(e) {
  const chosen = (e.target.value || '').trim();
  if (!chosen) return;
  syncTopicControls(chosen);
  displayQuote(getNextNonRepeatingQuote(chosen));
}

function handleTopicButtonClick() {
  const topicList = getAvailableTopics();
  const currentIdx = topicList.findIndex((t) => t.toLowerCase() === activeTopic.toLowerCase());
  const nextTopic = topicList[(currentIdx + 1) % topicList.length];
  syncTopicControls(nextTopic);
  displayQuote(getNextNonRepeatingQuote(nextTopic));
}

function handleNewQuoteClick() {
  const select = document.querySelector('select');
  const selectedVal = select && select.value ? select.value.trim() : activeTopic;
  const topicToUse =
    selectedVal && selectedVal.toLowerCase() !== 'topic' ? selectedVal : activeTopic;

  syncTopicControls(topicToUse);
  displayQuote(getNextNonRepeatingQuote(topicToUse));
}

function handleCopyClick() {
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

      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.alignItems = 'center';
      row.style.gap = '12px';
      row.style.marginBottom = '10px';

      const span = document.createElement('span');
      span.innerHTML = `"${quoteText}" — <strong>${author}</strong> (${topic})`;

      const delBtn = document.createElement('button');
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async () => {
        if (!item.id) return;
        await fetch(`${API_BASE}/api/favorites/${item.id}`, { method: 'DELETE' });
        loadFavorites();
      });

      row.appendChild(span);
      row.appendChild(delBtn);
      container.appendChild(row);
    });
  } catch (err) {
    console.error('Error loading favorites:', err);
  }
}

async function handleSaveClick() {
  try {
    const res = await fetch(`${API_BASE}/api/favorites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: currentQuote.text,
        author: currentQuote.author,
        topic: activeTopic
      })
    });
    if (res.ok) {
      await loadFavorites();
    }
  } catch (err) {
    console.error('Error saving favorite:', err);
  }
}

function bindEvents() {
  const select = document.querySelector('select');
  if (select) {
    select.addEventListener('change', handleTopicDropdownChange);
  }

  document.querySelectorAll('button').forEach((btn) => {
    const label = btn.textContent.trim().toLowerCase();
    if (label.includes('new quote')) {
      btn.addEventListener('click', handleNewQuoteClick);
    } else if (label === 'topic') {
      btn.addEventListener('click', handleTopicButtonClick);
    } else if (label.includes('copy')) {
      btn.addEventListener('click', handleCopyClick);
    } else if (label.includes('save')) {
      btn.addEventListener('click', handleSaveClick);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const select = document.querySelector('select');
  const initialTopic =
    select && select.value && select.value.trim() ? select.value.trim() : 'Work';
  syncTopicControls(initialTopic);
  bindEvents();
  loadFavorites();
});