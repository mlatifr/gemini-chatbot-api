document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');

  // Store conversation history
  const conversationHistory = [];

  chatForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const userMessage = userInput.value.trim();
    if (!userMessage) return;

    appendMessage('user', userMessage);
    conversationHistory.push({ role: 'user', text: userMessage });
    userInput.value = '';
    
    // Disable input and button while waiting
    userInput.disabled = true;
    chatForm.querySelector('button').disabled = true;

    // Show temporary "Thinking..." message
    const botMessageDiv = appendMessage('bot', 'Thinking...');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation: conversationHistory })
      });

      const data = await response.json();

      if (response.ok && data.result) {
        updateMessage(botMessageDiv, data.result);
        conversationHistory.push({ role: 'model', text: data.result });
      } else {
        updateMessage(botMessageDiv, 'Sorry, no response received.');
      }
    } catch (error) {
      console.error('Error:', error);
      updateMessage(botMessageDiv, 'Failed to get response from server.');
    } finally {
      // Re-enable input and button
      userInput.disabled = false;
      chatForm.querySelector('button').disabled = false;
      userInput.focus();
    }
  });

  function appendMessage(sender, text) {
    const messageDiv = document.createElement('div');
    messageDiv.innerHTML = `<strong>${sender}:</strong> <span></span>`;
    messageDiv.querySelector('span').textContent = text;
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageDiv;
  }

  function updateMessage(messageDiv, newText) {
    const textSpan = messageDiv.querySelector('span');
    if (textSpan) {
      textSpan.textContent = newText;
    }
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});