/** @type {{ role: string, content: string }[]} */
var chatHistory = [];

var messagesList = document.querySelector('.messages-list');
var messageForm = document.querySelector('.message-form');
var messageInput = document.querySelector('.message-input');
var messagesBox = document.querySelector('.messages-box');
var chatHero = document.querySelector('.chat-hero');

function typeMessage(element, message) {
  var caret = document.createElement('span');
  caret.className = 'typing-caret';
  caret.textContent = '▍';
  element.appendChild(caret);

  var index = 0;
  function type() {
    if (index < message.length) {
      caret.insertAdjacentText('beforebegin', message.charAt(index));
      index++;
      setTimeout(type, 10);
      messagesBox.scrollTop = messagesBox.scrollHeight;
    } else {
      caret.remove();
    }
  }
  type();
}

function extractLinks(text) {
  var urlRegex = /(https?:\/\/[^\s)]+)/g;
  var matches = text.match(urlRegex);
  return matches && matches.length > 0 ? matches[0].replace(/[.,;:!?]+$/, '') : '';
}

function appendMessage(role, text, html) {
  var li = document.createElement('li');
  var cssClass = role === 'user' ? 'sent' : 'received';
  var contentClass = role === 'user' ? 'message-content-USER' : 'message-content-AI';

  li.classList.add('message', cssClass);
  li.innerHTML =
    '<div class="message-text">' +
      '<div class="' + contentClass + '"><span class="bubble-text"></span></div>' +
    '</div>';

  messagesList.appendChild(li);
  messagesBox.scrollTop = messagesBox.scrollHeight;

  var contentEl = li.querySelector('.bubble-text');

  if (role === 'assistant' && html) {
    // A reply with equations: the server sends it ready, maths as MathML.
    contentEl.innerHTML = html;
    messagesBox.scrollTop = messagesBox.scrollHeight;
  } else if (role === 'assistant') {
    var link = extractLinks(text);
    if (link) {
      var escaped = text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
      contentEl.innerHTML = escaped.replace(link, '<a href="' + link + '" target="_blank" rel="noopener">' + link.replace(/^https?:\/\/(www\.)?/, '') + '</a>');
    } else {
      typeMessage(contentEl, text);
    }
  } else {
    contentEl.textContent = text;
  }

  return li;
}

function appendThinking() {
  var li = document.createElement('li');
  li.classList.add('message', 'received');
  // The three dots are drawn and animated by site.css.
  li.innerHTML = '<div class="message-text"><div class="message-content-AI"><span class="bubble-text thinking-text">Thinking</span></div></div>';
  messagesList.appendChild(li);
  messagesBox.scrollTop = messagesBox.scrollHeight;
  return li;
}

function sendMessage(message) {
  if (!message) return;

  // Dismiss hero on first user interaction
  if (chatHero && !chatHero.classList.contains('is-dismissed')) {
    chatHero.classList.add('is-dismissed');
    chatHero.style.display = 'none';
  }

  appendMessage('user', message);
  chatHistory.push({ role: 'user', content: message });
  if (window.fireCollision) window.fireCollision();

  var thinkingEl = appendThinking();

  fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // The width lets the server break long equations to fit this screen.
    body: JSON.stringify({ message: message, history: chatHistory.slice(0, -1), width: messagesList.clientWidth }),
  })
    .then(function (res) {
      if (!res.ok) throw new Error('Request failed (' + res.status + ')');
      return res.json();
    })
    .then(function (data) {
      thinkingEl.remove();
      var response = (data.response || '').replace(/^\s+/, '');
      appendMessage('assistant', response, data.html);
      chatHistory.push({ role: 'assistant', content: response });
    })
    .catch(function () {
      thinkingEl.remove();
      appendMessage('assistant', 'Sorry, something went wrong. Please try again.');
    });
}

messageForm.addEventListener('submit', function (event) {
  event.preventDefault();
  var message = messageInput.value.trim();
  if (!message) return;
  messageInput.value = '';
  sendMessage(message);
});

// Suggestion chips: prefill + focus, do not auto-send
document.querySelectorAll('.chip').forEach(function (chip) {
  chip.addEventListener('click', function () {
    var prompt = chip.getAttribute('data-prompt') || chip.textContent.trim();
    messageInput.value = prompt;
    messageInput.focus();
  });
});

// When the keyboard opens the page gets shorter. Keep the latest message in
// view instead of leaving it cut off behind the input.
window.addEventListener('resize', function () {
  if (messagesList.children.length) messagesBox.scrollTop = messagesBox.scrollHeight;
});
