export type WorkflowRequest =
  | { stage: "initial"; message: string }
  | {
      stage: "clarification";
      message: string;
      clarification_question: string;
      clarification_answer: string;
    };

export type WorkflowResult =
  | { status: "out_of_scope"; message: string }
  | { status: "clarification_required"; question: string; missing_fields: string[] }
  | {
      status: "saved";
      notification_status: "sent" | "failed";
      qualification_status: "complete" | "incomplete";
    };

export class ContactRequiredError extends Error {}

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function responseMessage(value: unknown): string | undefined {
  const message = record(value)?.message;
  return typeof message === "string" ? message.trim() || undefined : undefined;
}

function parseResult(value: unknown): WorkflowResult {
  const data = record(value);
  if (data?.status === "out_of_scope") {
    const message = responseMessage(data);
    if (!message || message.length > 1000) {
      throw new Error("Получен некорректный ответ помощника. Попробуйте ещё раз.");
    }
    return { status: "out_of_scope", message };
  }
  if (data?.status === "clarification_required") {
    if (
      typeof data.question !== "string" || !data.question.trim() ||
      data.question.length > 500 || !Array.isArray(data.missing_fields) ||
      !data.missing_fields.every((field) => typeof field === "string")
    ) {
      throw new Error("Получен некорректный уточняющий вопрос. Попробуйте ещё раз.");
    }
    return {
      status: "clarification_required",
      question: data.question.trim(),
      missing_fields: data.missing_fields,
    };
  }
  if (data?.status === "saved") {
    if (data.notification_status !== "sent" && data.notification_status !== "failed") {
      throw new Error("Заявка сохранена, но статус Telegram неизвестен. Проверьте уведомление; повторно отправлять заявку не нужно.");
    }
    if (data.qualification_status !== "complete" && data.qualification_status !== "incomplete") {
      throw new Error("Заявка сохранена, но статус её полноты неизвестен. Проверьте таблицу; повторно отправлять заявку не нужно.");
    }
    return {
      status: "saved",
      notification_status: data.notification_status,
      qualification_status: data.qualification_status,
    };
  }
  throw new Error(responseMessage(value) ?? "Не получено подтверждение обработки. Проверьте таблицу и Telegram перед повторной отправкой.");
}

export async function submitLead(url: string, request: WorkflowRequest): Promise<WorkflowResult> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(90_000),
    });
  } catch {
    throw new Error("Не удалось получить ответ от сервиса. Попробуйте позже.");
  }
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error("Получен некорректный ответ. Проверьте таблицу и Telegram перед повторной отправкой.");
  }
  if (!response.ok) {
    const code = record(data)?.error;
    const message = responseMessage(data);
    if (response.status === 422) {
      throw new ContactRequiredError(message ?? "Укажите контактные данные, чтобы отправить заявку.");
    }
    if (message) throw new Error(message);
    switch (code) {
      case "invalid_request":
      case "invalid_message":
        throw new Error("Проверьте текст заявки или ответа и попробуйте ещё раз.");
      case "ai_service_failed":
      case "invalid_ai_response":
        throw new Error("Не удалось получить корректный анализ. Заявка не сохранена.");
      case "storage_write_failed":
        throw new Error("Запись в таблицу не подтверждена. Проверьте таблицу перед повторной отправкой.");
      default:
        throw new Error("Не удалось обработать заявку. Проверьте таблицу и Telegram перед повторной отправкой.");
    }
  }
  return parseResult(data);
}
