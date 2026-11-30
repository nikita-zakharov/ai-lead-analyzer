<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import {
  ContactRequiredError,
  submitLead,
  type WorkflowRequest,
  type WorkflowResult,
} from "./workflow";
import googleSheetsIcon from "./assets/google-sheets.svg";
import telegramIcon from "./assets/telegram.svg";

const sheetsUrl =
  "https://docs.google.com/spreadsheets/d/1eKnAZhboUfNOQwa_vq1FQib5nO8389-m5706iM5daIQ/edit?usp=sharing";
const telegramUrl = "https://t.me/my_first_991_bot";
const destinations = [
  { label: "Открыть таблицу", url: sheetsUrl, icon: googleSheetsIcon },
  { label: "Открыть Telegram", url: telegramUrl, icon: telegramIcon },
];
const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL?.trim() ?? "";
const examples = [
  {
    label: "Разработка сайта",
    text: "Здравствуйте! Нужен сайт для студии мебели: каталог, форма заявки и интеграция с CRM. Бюджет 120 000 рублей, срок — один месяц. Меня зовут Алексей, контакт: alexey@example.com.",
  },
  {
    label: "Доработка сайта",
    text: "Добрый день! В нашем интернет-магазине перестала работать оплата. Нужно исправить сегодня. Бюджет 15 000 рублей. Меня зовут Мария, контакт: maria@example.com.",
  },
  {
    label: "Без контакта",
    text: "Здравствуйте! Нужен сайт для небольшой кофейни: меню, фотографии и адрес. Бюджет 50 000 рублей, хотелось бы запустить через три недели.",
  },
  {
    label: "Вопрос про обучение",
    text: "Здравствуйте! Подскажите, проводите ли вы обучение по работе с сайтом? Хотим научиться самостоятельно менять тексты и добавлять товары в WordPress. Как проходит обучение и сколько стоит? Меня зовут Ирина, контакт: irina@example.com.",
  },
];

type ChatMessage = {
  role: "assistant" | "user";
  text: string;
  result?: Extract<WorkflowResult, { status: "saved" }>;
  errorTitle?: string;
  canRetry?: boolean;
};
const welcome: ChatMessage = {
  role: "assistant",
  text: "Здравствуйте! Расскажите, какой сайт или доработку вы хотите заказать. Я помогу оформить заявку и передам её менеджеру.",
};
const messages = ref<ChatMessage[]>([]);
const welcoming = ref(true);
let welcomeTimer: ReturnType<typeof setTimeout> | undefined;
const stage = ref<"initial" | "clarification" | "complete">("initial");
const text = ref("");
const originalMessage = ref("");
const clarificationQuestion = ref("");
const submitting = ref(false);
const failedSubmission = ref<WorkflowRequest | null>(null);
const chatHistory = ref<HTMLElement | null>(null);
const messageLimit = computed(() => (stage.value === "initial" ? 10000 : 2000));
const canSend = computed(
  () =>
    Boolean(webhookUrl) &&
    !welcoming.value &&
    !submitting.value &&
    !failedSubmission.value &&
    stage.value !== "complete" &&
    Boolean(text.value.trim()),
);

onMounted(() => {
  welcomeTimer = setTimeout(() => {
    messages.value.push({ ...welcome });
    welcoming.value = false;
    scrollToLatest();
  }, 1500);
});

onUnmounted(() => clearTimeout(welcomeTimer));

function scrollToLatest(): void {
  nextTick(() =>
    chatHistory.value?.scrollTo({
      top: chatHistory.value.scrollHeight,
      behavior: "smooth",
    }),
  );
}

function useExample(value: string): void {
  if (stage.value !== "initial" || submitting.value) return;
  text.value = value;
}

function newLead(): void {
  if (submitting.value) return;
  messages.value = [{ ...welcome }];
  stage.value = "initial";
  text.value = "";
  originalMessage.value = "";
  clarificationQuestion.value = "";
  failedSubmission.value = null;
}

async function sendLead(): Promise<void> {
  const draft = text.value.trim();
  if (!canSend.value) return;
  const request: WorkflowRequest =
    stage.value === "initial"
      ? { stage: "initial", message: draft }
      : {
          stage: "clarification",
          message: originalMessage.value,
          clarification_question: clarificationQuestion.value,
          clarification_answer: draft,
        };
  messages.value.push({ role: "user", text: draft });
  text.value = "";
  scrollToLatest();
  await submitMessage(request);
}

async function retrySubmission(): Promise<void> {
  const submission = failedSubmission.value;
  if (!submission || submitting.value) return;
  failedSubmission.value = null;
  if (messages.value.at(-1)?.canRetry) messages.value.pop();
  await submitMessage(submission);
}

async function submitMessage(request: WorkflowRequest): Promise<void> {
  submitting.value = true;
  try {
    const result = await submitLead(webhookUrl, request);
    if (
      result.status === "clarification_required" &&
      request.stage !== "initial"
    ) {
      throw new Error(
        "Получен повторный уточняющий вопрос. Заявка не завершена.",
      );
    }
    if (result.status === "clarification_required") {
      // The workflow asks only once. Keep the first request for the next stage.
      originalMessage.value = request.message;
      clarificationQuestion.value = result.question;
      messages.value.push({ role: "assistant", text: result.question });
      stage.value = "clarification";
    } else if (result.status === "out_of_scope") {
      messages.value.push({ role: "assistant", text: result.message });
      stage.value = "complete";
    } else {
      messages.value.push({
        role: "assistant",
        text: "Заявка обработана.",
        result,
      });
      stage.value = "complete";
    }
  } catch (cause) {
    const contactRequired = cause instanceof ContactRequiredError;
    failedSubmission.value = contactRequired ? null : request;
    messages.value.push({
      role: "assistant",
      errorTitle: contactRequired
        ? "Заявка не принята"
        : "Не удалось отправить заявку",
      text:
        cause instanceof Error ? cause.message : "Не удалось отправить заявку.",
      canRetry: !contactRequired,
    });
  } finally {
    submitting.value = false;
    scrollToLatest();
  }
}
</script>

<template>
  <div class="page-shell">
    <main>
      <section class="intro">
        <h1>
          Обработка заявок с сохранением <br />
          в Google Таблицы и уведомлением в Telegram
        </h1>
      </section>

      <div class="workspace-grid">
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
              @click="newLead"
            >
              Новая заявка
            </button>
          </div>

          <div
            ref="chatHistory"
            class="chat-history"
            role="log"
            aria-label="История переписки"
            aria-live="polite"
          >
            <article
              v-for="(message, index) in messages"
              :key="index"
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
                    @click="retrySubmission"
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
            <div v-if="welcoming || submitting" class="chat-row assistant">
              <div class="chat-bubble pending" role="status">
                <span class="spinner" aria-hidden="true"></span>
                {{
                  welcoming ? "Помощник печатает…" : "Обрабатываем сообщение…"
                }}
              </div>
            </div>
          </div>

          <form
            v-if="stage !== 'complete' && !failedSubmission"
            :aria-busy="submitting"
            @submit.prevent="sendLead"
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
            <p v-if="!webhookUrl" class="status-note">
              Отправка станет доступна после подключения обработки заявок.
            </p>
          </form>
          <div v-else class="completed-actions">
            <button class="primary-button" type="button" @click="newLead">
              <span>Начать новую заявку</span><span aria-hidden="true">↗</span>
            </button>
          </div>
        </section>

        <aside class="project-sidebar" aria-labelledby="project-title">
          <section>
            <h2 id="project-title">Как это работает</h2>
            <p class="intro-copy">
              Опишите задачу в чате. ИИ выделяет задачу, бюджет и сроки,
              определяет категорию и приоритет, уточняет контакт, если он не
              указан. Затем автоматизация сохраняет заявку в Google Таблицы и
              уведомляет менеджера в Telegram боте.
            </p>
          </section>

          <section aria-labelledby="purpose-title">
            <h2 id="purpose-title">Для чего</h2>
            <p class="intro-copy">
              ИИ-помощник собирает и упорядочивает заявки с сайта, чтобы
              менеджер получал готовое описание задачи и контакт клиента без
              ручного переноса данных.
            </p>
          </section>

          <section aria-labelledby="examples-title">
            <h2 id="examples-title">Попробуйте на примере</h2>
            <div class="examples" aria-label="Примеры обращений">
              <button
                v-for="example in examples"
                :key="example.label"
                type="button"
                :disabled="stage !== 'initial' || submitting"
                :title="example.label"
                @click="useExample(example.text)"
              >
                {{ example.label }}
              </button>
            </div>
          </section>

          <section aria-labelledby="destinations-title">
            <h2 id="destinations-title">Проверить запись</h2>
            <div class="destinations">
              <a
                v-for="destination in destinations"
                :key="destination.url"
                :href="destination.url"
                target="_blank"
                rel="noopener noreferrer"
                class="destination-link"
              >
                <img
                  :src="destination.icon"
                  class="service-icon"
                  alt=""
                  width="20"
                  height="20"
                />
                <span>{{ destination.label }}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
            <p class="author-credit">
              Автор Никита Захаров
              <a
                href="https://nzakharov.pro"
                target="_blank"
                rel="noopener noreferrer"
                >nzakharov.pro</a
              >
            </p>
          </section>
          <section aria-labelledby="technologies-title">
            <h2 id="technologies-title">Технологии</h2>
            <p class="intro-copy">
              Vue 3 · TypeScript · n8n · GigaChat · Google Sheets · Telegram Bot
              API
            </p>
          </section>
        </aside>
      </div>
    </main>
  </div>
</template>
