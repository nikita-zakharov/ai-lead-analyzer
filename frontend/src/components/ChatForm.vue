<script setup lang="ts">
const text = defineModel<string>({ required: true });
defineProps<{ stage: "initial" | "clarification" | "complete"; submitting: boolean; completed: boolean; messageLimit: number; canSend: boolean; configured: boolean }>();
const emit = defineEmits<{ submit: []; newLead: [] }>();
</script>

<template>
<form
            v-if="!completed"
            :aria-busy="submitting"
            @submit.prevent="emit('submit')"
          >
            <label for="lead-text">{{
              stage === "initial" ? "Сообщение клиента" : "Ваш ответ"
            }}</label>
            <textarea
              id="lead-text"
              v-model="text"
              :maxlength="messageLimit"
              rows="4"
              required
              :disabled="submitting"
              :placeholder="
                stage === 'initial'
                  ? 'Напишите обращение или выберите пример…'
                  : 'Ответьте на вопрос…'
              "
            />
            <div class="field-meta">
              <span
                >{{ text.length }} /
                {{ messageLimit.toLocaleString("ru-RU") }}</span
              >
            </div>
            <div class="chat-actions">
              <button class="primary-button" type="submit" :disabled="!canSend">
                <span>{{
                  submitting
                    ? "Обрабатываем…"
                    : stage === "initial"
                      ? "Отправить заявку"
                      : "Отправить ответ"
                }}</span
                ><span aria-hidden="true">↗</span>
              </button>
            </div>
            <p v-if="!configured" class="status-note">
              Отправка станет доступна после подключения обработки заявок.
            </p>
          </form>
          <div v-else class="completed-actions">
            <button class="primary-button" type="button" @click="emit('newLead')">
              <span>Начать новую заявку</span><span aria-hidden="true">↗</span>
            </button>
          </div>
</template>

<style scoped>
textarea {
  font: inherit;
}
label {
  display: block;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 10px;
}
textarea {
  display: block;
  width: 100%;
  min-height: 112px;
  padding: 15px;
  resize: none;
  border: 1px solid var(--border-field);
  border-radius: 10px;
  background: #fafbfd;
  color: var(--text);
  font-size: 16px;
  line-height: 1.6;
}
textarea::placeholder {
  color: #7b8797;
}
textarea:focus {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.field-meta {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 10px 0 16px;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.5;
}
.field-meta span:last-child {
  flex-shrink: 0;
}
.chat-actions {
  display: flex;
  gap: 10px;
}
.primary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 15px 18px;
  border: 0;
  border-radius: 10px;
  background: var(--accent);
  color: white;
  font-weight: 700;
  font-size: 14px;
}
.primary-button:not(:disabled):hover {
  background: var(--accent-hover);
}
.primary-button span:last-child {
  font-size: 19px;
}
.completed-actions {
  margin-top: 4px;
}
.status-note {
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.6;
  margin: 12px 0 0;
}
@media (min-width: 901px) {
form,
.completed-actions {
    flex-shrink: 0;
  }
textarea {
    height: clamp(96px, 16dvh, 132px);
    min-height: 96px;
  }
}
@media (max-width: 560px) {
.chat-actions {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
