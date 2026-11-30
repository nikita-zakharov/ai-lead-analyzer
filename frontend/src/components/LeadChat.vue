<script setup lang="ts">
import ChatHistory from "./ChatHistory.vue";
import ChatForm from "./ChatForm.vue";
import type { ChatMessage } from "../composables/useLeadChat";
const text = defineModel<string>({ required: true });
defineProps<{ messages: ChatMessage[]; welcoming: boolean; submitting: boolean; stage: "initial" | "clarification" | "complete"; completed: boolean; messageLimit: number; canSend: boolean; configured: boolean }>();
const emit = defineEmits<{ submit: []; retry: []; newLead: [] }>();
</script>

<template>
<section class="panel chat-panel" aria-labelledby="chat-title">
          <div class="panel-heading">
            <div>
              <p class="chat-kicker">AI-ПОМОЩНИК</p>
              <h2 id="chat-title">Виртуальный менеджер веб-студии</h2>
            </div>
            <button
              v-if="stage !== 'initial' || messages.length > 1"
              class="new-lead-button"
              type="button"
              :disabled="submitting"
              @click="emit('newLead')"
            >
              Новая заявка
            </button>
          </div>

          <ChatHistory :messages="messages" :welcoming="welcoming" :submitting="submitting" @retry="emit('retry')" />
          <ChatForm v-model="text" :stage="stage" :submitting="submitting" :completed="completed" :message-limit="messageLimit" :can-send="canSend" :configured="configured" @submit="emit('submit')" @new-lead="emit('newLead')" />
        </section>
</template>

<style scoped>
h2 {
  margin-top: 0;
}
.chat-panel {
  min-width: 0;
}
.chat-kicker {
  color: var(--accent);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.14em;
  margin-bottom: 8px;
}
.panel {
  background: white;
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 28px;
  box-shadow: 0 10px 40px #18223009;
}
.panel-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}
h2 {
  font-size: 20px;
  letter-spacing: -0.035em;
  margin-bottom: 0;
}
.new-lead-button {
  border: 1px solid var(--border-button);
  border-radius: 9px;
  background: var(--background);
  color: var(--text-button);
  padding: 10px 12px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}
.new-lead-button:hover {
  background: var(--surface-hover);
}
@media (min-width: 901px) {
.chat-panel {
    display: flex;
    flex-direction: column;
    min-height: 0;
    padding: clamp(18px, 3dvh, 28px);
    overflow-y: auto;
  }
.panel-heading {
    flex-shrink: 0;
  }
.panel-heading {
    margin-bottom: 12px;
  }
}
@media (max-width: 560px) {
.panel {
    padding: 20px;
  }
.panel-heading {
    flex-direction: column;
    align-items: stretch;
  }
.new-lead-button {
    align-self: flex-start;
  }
}
</style>
