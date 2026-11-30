<script setup lang="ts">
import LeadExamples from "./LeadExamples.vue";
import DestinationLinks from "./DestinationLinks.vue";
defineProps<{ examplesDisabled: boolean }>();
const emit = defineEmits<{ selectExample: [text: string] }>();
</script>

<template>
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

          <LeadExamples :disabled="examplesDisabled" @select="emit('selectExample', $event)" />
          <DestinationLinks />
          <section aria-labelledby="technologies-title">
            <h2 id="technologies-title">Технологии</h2>
            <p class="intro-copy">
              Vue 3 · TypeScript · n8n · GigaChat · Google Sheets · Telegram Bot
              API
            </p>
          </section>
        </aside>
</template>

<style scoped>
.project-sidebar {
  display: grid;
  gap: 20px;
  padding-top: 8px;
  min-width: 0;
}
.project-sidebar h2 {
  font-size: 16px;
  margin-bottom: 12px;
}
.intro-copy {
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.65;
  max-width: 660px;
  margin-bottom: 0;
}
@media (min-width: 901px) {
.project-sidebar {
    align-content: start;
    gap: clamp(12px, 2.4dvh, 20px);
    overflow-y: auto;
    padding: 4px;
  }
.project-sidebar h2 {
    margin-bottom: 8px;
  }
.intro-copy {
    font-size: 14px;
    line-height: 1.55;
  }
}
@media (max-width: 900px) {
.project-sidebar {
    padding-top: 0;
  }
}
</style>
