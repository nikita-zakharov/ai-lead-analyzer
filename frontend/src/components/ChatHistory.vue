<script setup lang="ts">
import { ref, watch } from "vue";
import ChatMessage from "./ChatMessage.vue";
import type { ChatMessage as Message } from "../composables/useLeadChat";
const props = defineProps<{ messages: Message[]; welcoming: boolean; submitting: boolean }>();
const emit = defineEmits<{ retry: [] }>();
const chatHistory = ref<HTMLElement | null>(null);
watch(() => [props.messages.length, props.welcoming, props.submitting], () => {
  chatHistory.value?.scrollTo({ top: chatHistory.value.scrollHeight, behavior: "smooth" });
}, { flush: "post" });
</script>

<template>
<div
            ref="chatHistory"
            class="chat-history"
            role="log"
            aria-label="История переписки"
            aria-live="polite"
          >
            <ChatMessage v-for="(message, index) in messages" :key="index" :message="message" :submitting="submitting" @retry="emit('retry')" />
            <div v-if="welcoming || submitting" class="chat-row assistant">
              <div class="chat-bubble pending" role="status">
                <span class="spinner" aria-hidden="true"></span>
                {{
                  welcoming ? "Помощник печатает…" : "Обрабатываем сообщение…"
                }}
              </div>
            </div>
          </div>
</template>

<style scoped>
.chat-history {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 120px;
  max-height: 440px;
  overflow-y: auto;
  padding: 18px 12px;
  margin: 0 -12px 22px;
  border-block: 1px solid var(--surface-hover);
  scrollbar-color: #bdc8d8 transparent;
}
.chat-row {
  display: flex;
}
.chat-bubble {
  max-width: min(85%, 560px);
  border-radius: 15px 15px 15px 4px;
  padding: 13px 16px;
  background: var(--surface-message);
  color: #28384d;
  font-size: 14px;
  line-height: 1.6;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
.pending {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-secondary);
}
.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  flex: 0 0 auto;
}
@media (min-width: 901px) {
.chat-history {
    flex: 1;
    max-height: none;
    margin-bottom: 16px;
  }
.chat-row {
    flex-shrink: 0;
  }
}
@media (max-width: 560px) {
.chat-history {
    max-height: 50dvh;
  }
.chat-bubble {
    max-width: 93%;
  }
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
.spinner {
    animation: none;
  }
}
</style>
