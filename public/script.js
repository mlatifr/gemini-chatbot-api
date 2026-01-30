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

    appendMessage('latif', userMessage);
    conversationHistory.push({ role: 'user', text: userMessage });
    userInput.value = '';
    
    // Disable input and button while waiting
    userInput.disabled = true;
    chatForm.querySelector('button').disabled = true;

    // Show temporary "Thinking..." message
    const botMessageDiv = appendMessage('your gemini assistant', 'Thinking...');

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
    const wrapperDiv = document.createElement('div');
    wrapperDiv.style.display = 'flex';
    wrapperDiv.style.marginBottom = '10px';

    const messageDiv = document.createElement('div');
    messageDiv.style.maxWidth = '70%';
    messageDiv.style.padding = '10px 15px';
    messageDiv.style.borderRadius = '20px';
    messageDiv.style.fontFamily = 'sans-serif';

    if (sender === 'latif') {
      wrapperDiv.style.justifyContent = 'flex-end';
      messageDiv.style.backgroundColor = '#007AFF';
      messageDiv.style.color = 'white';
      messageDiv.style.borderBottomRightRadius = '4px';
    } else {
      wrapperDiv.style.justifyContent = 'flex-start';
      messageDiv.style.backgroundColor = '#34C759';
      messageDiv.style.color = 'white';
      messageDiv.style.borderBottomLeftRadius = '4px';
    }

    messageDiv.innerHTML = `<strong>${sender}:</strong> <br><span></span>`;
    messageDiv.querySelector('span').textContent = text;
    wrapperDiv.appendChild(messageDiv);
    chatBox.appendChild(wrapperDiv);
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