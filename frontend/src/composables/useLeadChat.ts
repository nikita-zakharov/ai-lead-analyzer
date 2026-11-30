import { computed, onMounted, onUnmounted, ref } from "vue";
import { ContactRequiredError, submitLead, type WorkflowRequest, type WorkflowResult } from "../workflow";

export type ChatMessage = {
  role: "assistant" | "user";
  text: string;
  result?: Extract<WorkflowResult, { status: "saved" }>;
  errorTitle?: string;
  canRetry?: boolean;
};

export function useLeadChat() {
  const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL?.trim() ?? "";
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
    }, 1500);
  });

  onUnmounted(() => clearTimeout(welcomeTimer));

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
    }
  }

  return { messages, welcoming, stage, text, submitting, failedSubmission, messageLimit, canSend, webhookUrl, useExample, newLead, sendLead, retrySubmission };
}
