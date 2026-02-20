const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

let messages = [];

function addMessage(content, isUser) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${isUser ? 'user-message' : 'ai-message'}`;
  messageDiv.textContent = content;
  chatBox.appendChild(messageDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
  return messageDiv;
}

async function sendMessage() {
  const content = userInput.value.trim();
  if (!content) return;

  addMessage(content, true);
  messages.push({ role: 'user', content });
  userInput.value = '';
  sendBtn.disabled = true;

  const aiMessageDiv = addMessage('', false);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages })
    });

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let aiResponse = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = JSON.parse(line.slice(6));
          aiResponse += data.text;
          aiMessageDiv.textContent = aiResponse;
          chatBox.scrollTop = chatBox.scrollHeight;
        }
      }
    }

    messages.push({ role: 'assistant', content: aiResponse });
  } catch (error) {
    aiMessageDiv.textContent = '抱歉，出现了一些问题，请稍后再试。';
  }

  sendBtn.disabled = false;
}

sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') sendMessage();
});
