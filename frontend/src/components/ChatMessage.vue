<script setup lang="ts">
import type { ChatMessage } from "../composables/useLeadChat";
defineProps<{ message: ChatMessage; submitting: boolean }>();
const emit = defineEmits<{ retry: [] }>();
</script>

<template>
<article
              class="chat-row"
              :class="message.role"
            >
              <div
                class="chat-bubble"
                :class="{
                  'result-bubble': message.result,
                  'error-bubble': message.errorTitle,
                }"
                :role="message.errorTitle ? 'alert' : undefined"
              >
                <template v-if="message.errorTitle">
                  <div class="error-heading">
                    <span class="error-icon" aria-hidden="true">!</span>
                    <strong>{{ message.errorTitle }}</strong>
                  </div>
                  <p>{{ message.text }}</p>
                  <button
                    v-if="message.canRetry"
                    class="retry-button"
                    type="button"
                    :disabled="submitting"
                    @click="emit('retry')"
                  >
                    Повторить отправку
                  </button>
                </template>
                <p v-else-if="!message.result">{{ message.text }}</p>
                <template v-else>
                  <strong>Ваша заявка отправлена!</strong>
                  <p>
                    {{
                      message.result.qualification_status === "complete"
                        ? "Менеджер скоро свяжется с вами."
                        : "Спасибо за обращение!"
                    }}
                  </p>
                  <p
                    v-if="message.result.notification_status === 'failed'"
                    class="status-note"
                  >
                    Заявка сохранена, но уведомление менеджеру доставить не
                    удалось. Повторно отправлять заявку не нужно.
                  </p>
                </template>
              </div>
            </article>
</template>

<style scoped>
.chat-row {
  display: flex;
}
.chat-row.user {
  justify-content: flex-end;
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
.user .chat-bubble {
  border-radius: 15px 15px 4px 15px;
  background: var(--accent);
  color: white;
}
.chat-bubble p {
  margin: 0;
}
.chat-bubble p + p {
  margin-top: 8px;
}
.result-bubble {
  border: 1px solid var(--border-field);
  background: var(--background);
}
.result-bubble strong {
  display: block;
  margin-bottom: 8px;
}
.error-bubble {
  border: 1px solid #e9c6c2;
  background: #fff7f6;
  color: #7d2c28;
}
.error-heading {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 8px;
}
.error-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: #a63731;
  color: white;
  font-size: 13px;
  font-weight: 800;
}
.retry-button {
  margin-top: 12px;
  padding: 8px 11px;
  border: 1px solid #cf918b;
  border-radius: 7px;
  background: white;
  color: #8e302a;
  font-size: 12px;
  font-weight: 700;
}
.retry-button:not(:disabled):hover {
  background: #fff0ee;
}
.status-note {
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.6;
  margin: 12px 0 0;
}
@media (min-width: 901px) {
.chat-row {
    flex-shrink: 0;
  }
}
@media (max-width: 560px) {
.chat-bubble {
    max-width: 93%;
  }
}
</style>
