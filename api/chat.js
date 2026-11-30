import { createChatHandler } from '../server/chat.mjs';
import { SYSTEM_INSTRUCTION } from '../src/ui/chatbotPrompt.mjs';

export default {
  fetch: createChatHandler({ systemInstruction: SYSTEM_INSTRUCTION }),
};
