<script setup lang="ts">
import LeadChat from "./components/LeadChat.vue";
import ProjectSidebar from "./components/ProjectSidebar.vue";
import { useLeadChat } from "./composables/useLeadChat";
const { messages, welcoming, stage, text, submitting, failedSubmission, messageLimit, canSend, webhookUrl, useExample, newLead, sendLead, retrySubmission } = useLeadChat();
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
        <LeadChat v-model="text" :messages="messages" :welcoming="welcoming" :submitting="submitting" :stage="stage" :completed="stage === 'complete' || Boolean(failedSubmission)" :message-limit="messageLimit" :can-send="canSend" :configured="Boolean(webhookUrl)" @submit="sendLead" @retry="retrySubmission" @new-lead="newLead" />
        <ProjectSidebar :examples-disabled="stage !== 'initial' || submitting" @select-example="useExample" />
      </div>
    </main>
  </div>
</template>

<style scoped>
h1 {
  margin-top: 0;
}
.page-shell {
  max-width: 1160px;
  margin: 0 auto;
  padding: 0 24px;
}
main {
  padding-bottom: 32px;
}
.intro {
  padding: 28px 0 20px;
}
.workspace-grid {
  display: grid;
  grid-template-columns: minmax(0, 752px) minmax(280px, 330px);
  align-items: start;
  gap: 16px;
}
h1 {
  max-width: 960px;
  font-size: clamp(30px, 5vw, 42px);
  line-height: 1.15;
  letter-spacing: -0.05em;
  margin-bottom: 16px;
}
@media (min-width: 901px) {
.page-shell {
    height: 100dvh;
  }
main {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    padding-bottom: 20px;
  }
.intro {
    flex-shrink: 0;
  }
h1 {
    font-size: clamp(28px, 4.8dvh, 42px);
    margin-bottom: 0;
  }
.workspace-grid {
    flex: 1;
    min-height: 0;
    align-items: stretch;
  }
}
@media (max-width: 900px) {
.workspace-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
.page-shell {
    max-width: 800px;
  }
}
@media (max-width: 560px) {
.page-shell {
    padding: 0 16px;
  }
.intro {
    padding-top: 24px;
  }
}
</style>
