(() => {
  const root = document.getElementById('chatbotRoot');
  const toggleBtn = document.getElementById('chatbotToggle');
  const closeBtn = document.getElementById('chatbotClose');
  const win = document.getElementById('chatbotWindow');
  const form = document.getElementById('chatbotForm');
  const input = document.getElementById('chatbotInput');
  const messagesBox = document.getElementById('chatbotMessages');
  const chipsContainer = document.getElementById('chatbotChips');

  if (!root || !toggleBtn || !win || !form || !input || !messagesBox) return;

  let isOpen = false;
  let isSending = false;

  const setOpen = (next) => {
    isOpen = Boolean(next);
    win.classList.toggle('is-hidden', !isOpen);
    win.setAttribute('aria-hidden', String(!isOpen));
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    toggleBtn.classList.toggle('is-active', isOpen);
    if (isOpen) {
      setTimeout(() => input.focus(), 120);
    }
  };

  toggleBtn.addEventListener('click', () => setOpen(!isOpen));
  if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      setOpen(false);
    }
  });

  const escapeHtml = (str) =>
    String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const formatBotReply = (text) => {
    let html = escapeHtml(text);
    // Bold **...**
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Markdown links [label](url)
    html = html.replace(
      /\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );
    // Auto-link bare URLs
    html = html.replace(
      /(^|[\s(])(https?:\/\/[^\s<)]+)/g,
      '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>'
    );
    // Line breaks
    html = html.replace(/\n/g, '<br>');
    return html;
  };

  const scrollToBottom = () => {
    messagesBox.scrollTop = messagesBox.scrollHeight;
  };

  const appendMessage = (role, text, isRawHtml = false) => {
    const row = document.createElement('div');
    row.className = `chat-msg ${role === 'user' ? 'chat-msg--user' : 'chat-msg--bot'}`;

    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    if (isRawHtml) {
      bubble.innerHTML = text;
    } else if (role === 'user') {
      bubble.textContent = text;
    } else {
      bubble.innerHTML = formatBotReply(text);
    }

    row.appendChild(bubble);
    messagesBox.appendChild(row);
    scrollToBottom();
    return row;
  };

  const sendMessage = async (text) => {
    const trimmed = String(text || '').trim();
    if (!trimmed || isSending) return;

    isSending = true;
    appendMessage('user', trimmed);
    input.value = '';

    const typingRow = appendMessage(
      'bot',
      '<span class="chat-typing"><i></i><i></i><i></i></span>',
      true
    );

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();
      typingRow.remove();

      if (!res.ok || !data.ok) {
        appendMessage('bot', data.error || 'Sorry, I could not respond right now.');
      } else {
        appendMessage('bot', data.reply);
      }
    } catch {
      typingRow.remove();
      appendMessage('bot', 'Network error. Please try again in a moment.');
    } finally {
      isSending = false;
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage(input.value);
  });

  if (chipsContainer) {
    chipsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-chat-prompt]');
      if (!btn) return;
      const prompt = btn.getAttribute('data-chat-prompt');
      if (prompt) {
        if (!isOpen) setOpen(true);
        sendMessage(prompt);
      }
    });
  }
})();
