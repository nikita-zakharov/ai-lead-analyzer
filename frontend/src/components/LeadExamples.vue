<script setup lang="ts">
defineProps<{ disabled: boolean }>();
const emit = defineEmits<{ select: [text: string] }>();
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
</script>

<template>
<section aria-labelledby="examples-title">
            <h2 id="examples-title">Попробуйте на примере</h2>
            <div class="examples" aria-label="Примеры обращений">
              <button
                v-for="example in examples"
                :key="example.label"
                type="button"
                :disabled="disabled"
                :title="example.label"
                @click="emit('select', example.text)"
              >
                {{ example.label }}
              </button>
            </div>
          </section>
</template>

<style scoped>
.examples {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 0;
}
.examples button {
  border: 1px solid transparent;
  background: var(--accent);
  color: white;
  border-radius: 7px;
  padding: 8px 11px;
  font-size: 12px;
}
.examples button:not(:disabled):hover {
  background: var(--accent-hover);
}
h2 { font-size: 16px; letter-spacing: -0.035em; margin-bottom: 12px; }
@media (min-width: 901px) { h2 { margin-bottom: 8px; } }
</style>
