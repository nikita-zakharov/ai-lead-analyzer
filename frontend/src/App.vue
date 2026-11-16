<script setup lang="ts">
import { onMounted, ref } from 'vue';

type Lead = {
  id: string;
  original_text: string;
  category: 'заявка' | 'вопрос' | 'жалоба' | 'спам' | null;
  priority: 'low' | 'medium' | 'high' | null;
  summary: string | null;
  intent: string | null;
  suggested_reply: string | null;
  created_at: string;
};

const text = ref('');
const leads = ref<Lead[]>([]);
const selected = ref<Lead | null>(null);
const submitting = ref(false);
const loadingList = ref(true);
const submitError = ref('');
const listError = ref('');

const priorityLabels = { low: 'Низкий', medium: 'Средний', high: 'Высокий' };

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium', timeStyle: 'short',
  }).format(new Date(value));
}

async function loadLeads(): Promise<void> {
  loadingList.value = true;
  listError.value = '';
  try {
    const response = await fetch('/api/leads');
    if (!response.ok) throw new Error('Не удалось загрузить обращения.');
    leads.value = await response.json() as Lead[];
    if (!selected.value && leads.value.length > 0) selected.value = leads.value[0];
  } catch {
    listError.value = 'Не удалось загрузить обращения. Проверьте, запущен ли backend.';
  } finally {
    loadingList.value = false;
  }
}

async function submitLead(): Promise<void> {
  if (!text.value.trim() || submitting.value) return;
  submitting.value = true;
  submitError.value = '';

  try {
    const response = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text.value }),
    });
    if (!response.ok) {
      submitError.value = response.status === 502
        ? 'Сервис анализа временно недоступен. Попробуйте ещё раз.'
        : 'Не удалось обработать обращение. Проверьте текст и повторите попытку.';
      return;
    }

    selected.value = await response.json() as Lead;
    text.value = '';
    await loadLeads();
  } catch {
    submitError.value = 'Нет соединения с backend. Проверьте локальный запуск.';
  } finally {
    submitting.value = false;
  }
}

onMounted(() => { void loadLeads(); });
</script>

<template>
  <div class="page-shell">
    <header class="site-header">
      <div class="brand-mark" aria-hidden="true">AI</div>
      <div class="brand-name">Lead Analyzer</div>
      <span class="header-note">Демо · анализ обращений</span>
    </header>

    <main>
      <section class="intro">
        <p class="eyebrow">ПРОСТОЙ АНАЛИЗ ВХОДЯЩИХ ЗАПРОСОВ</p>
        <h1>Понять обращение<br /><span>за несколько секунд.</span></h1>
        <p class="intro-copy">Вставьте сообщение клиента. AI определит его тип и приоритет, кратко сформулирует суть и предложит ответ.</p>
      </section>

      <div class="workspace-grid">
        <section class="panel compose-panel" aria-labelledby="compose-title">
          <div class="panel-heading">
            <div>
              <p class="section-label">01 / ВХОДЯЩЕЕ СООБЩЕНИЕ</p>
              <h2 id="compose-title">Новое обращение</h2>
            </div>
          </div>

          <form @submit.prevent="submitLead">
            <label for="lead-text">Текст клиента</label>
            <textarea
              id="lead-text"
              v-model="text"
              maxlength="10000"
              rows="9"
              placeholder="Например: Здравствуйте! Хочу установить кондиционер на следующей неделе. Сколько стоит монтаж?"
              :disabled="submitting"
            />
            <div class="field-meta"><span>Вставьте сообщение без изменений</span><span>{{ text.length }} / 10 000</span></div>

            <p v-if="submitError" class="error-message" role="alert">{{ submitError }}</p>
            <button class="primary-button" type="submit" :disabled="!text.trim() || submitting">
              <span>{{ submitting ? 'Анализируем…' : 'Анализировать обращение' }}</span>
              <span aria-hidden="true">{{ submitting ? '⌛' : '↗' }}</span>
            </button>
            <p v-if="submitting" class="status-note" role="status">Ожидаем ответ модели и сохраняем результат.</p>
          </form>
        </section>

        <section class="panel result-panel" aria-labelledby="result-title">
          <div class="panel-heading">
            <div>
              <p class="section-label">02 / РЕЗУЛЬТАТ АНАЛИЗА</p>
              <h2 id="result-title">Карточка обращения</h2>
            </div>
            <span v-if="selected" class="record-id">#{{ selected.id }}</span>
          </div>

          <div v-if="selected" class="result-content">
            <div class="badges">
              <span class="badge category-badge">{{ selected.category ?? 'Без категории' }}</span>
              <span class="badge priority-badge" :class="`priority-${selected.priority ?? 'none'}`">
                {{ selected.priority ? priorityLabels[selected.priority] : 'Без приоритета' }} приоритет
              </span>
            </div>

            <div class="result-field">
              <h3>Кратко о запросе</h3>
              <p>{{ selected.summary ?? 'Анализ недоступен для этой записи.' }}</p>
            </div>
            <div class="result-field">
              <h3>Намерение клиента</h3>
              <p>{{ selected.intent ?? 'Не определено' }}</p>
            </div>
            <div class="reply-box">
              <h3>Вариант ответа</h3>
              <p>{{ selected.suggested_reply ?? 'Не сформирован' }}</p>
              <small>Проверьте факты перед отправкой клиенту.</small>
            </div>
            <p class="result-date">Обработано {{ formatDate(selected.created_at) }}</p>
          </div>
          <div v-else class="empty-result">
            <div class="empty-icon" aria-hidden="true">✳</div>
            <h3>Здесь появится анализ</h3>
            <p>Отправьте обращение, чтобы увидеть категорию, приоритет и предложенный ответ.</p>
          </div>
        </section>
      </div>

      <section class="history-section" aria-labelledby="history-title">
        <div class="history-heading">
          <div>
            <p class="section-label">АРХИВ</p>
            <h2 id="history-title">Последние обращения</h2>
          </div>
          <span class="history-count">{{ leads.length }} из 20</span>
        </div>

        <p v-if="loadingList" class="history-state" role="status">Загружаем обращения…</p>
        <p v-else-if="listError" class="history-state error-message" role="alert">{{ listError }}</p>
        <p v-else-if="leads.length === 0" class="history-state">Пока нет обработанных обращений.</p>
        <div v-else class="history-list">
          <button
            v-for="lead in leads"
            :key="lead.id"
            type="button"
            class="history-item"
            :class="{ active: selected?.id === lead.id }"
            :aria-pressed="selected?.id === lead.id"
            @click="selected = lead"
          >
            <span class="history-main">
              <span class="history-summary">{{ lead.summary ?? lead.original_text }}</span>
              <span class="history-original">{{ lead.original_text }}</span>
            </span>
            <span class="history-meta">
              <span>{{ lead.category ?? '—' }}</span>
              <time :datetime="lead.created_at">{{ formatDate(lead.created_at) }}</time>
            </span>
            <span class="history-arrow" aria-hidden="true">↗</span>
          </button>
        </div>
      </section>
    </main>

    <footer>AI Lead Analyzer · учебный MVP</footer>
  </div>
</template>
