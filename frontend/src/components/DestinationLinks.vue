<script setup lang="ts">
import googleSheetsIcon from "../assets/icons/google-sheets.svg";
import telegramIcon from "../assets/icons/telegram.svg";

const sheetsUrl =
  "https://docs.google.com/spreadsheets/d/1eKnAZhboUfNOQwa_vq1FQib5nO8389-m5706iM5daIQ/edit?usp=sharing";
const telegramUrl = "https://t.me/my_first_991_bot";
const destinations = [
  { label: "Открыть таблицу", url: sheetsUrl, icon: googleSheetsIcon },
  { label: "Открыть Telegram", url: telegramUrl, icon: telegramIcon },
];
</script>

<template>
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
</template>

<style scoped>
.destinations {
  display: grid;
  gap: 12px;
}
.destination-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 13px 16px;
  border: 1px solid var(--border-button);
  border-radius: 10px;
  background: white;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
}
.destination-link:hover {
  border-color: #93b4ed;
}
.service-icon {
  display: block;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}
.author-credit {
  margin: 12px 0 0;
  color: var(--text-muted);
  font-size: 12px;
  line-height: 1.5;
}
@media (min-width: 901px) {
.destinations {
    gap: 8px;
  }
.destination-link {
    padding: 11px 14px;
  }
}
h2 { font-size: 16px; letter-spacing: -0.035em; margin-bottom: 12px; }
@media (min-width: 901px) { h2 { margin-bottom: 8px; } }
</style>
