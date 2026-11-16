import Fastify from "fastify";
import { AnalysisError } from "./gigachat.js";
import {
  createLeadSchema,
  type LeadAnalyzer,
  type LeadStore,
} from "./leads.js";

export function buildApp(store: LeadStore, analyzer: LeadAnalyzer) {
  const app = Fastify({ logger: true });

  app.post("/api/leads", async (request, reply) => {
    const parsed = createLeadSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: "text must contain 1–10000 characters" });
    }

    let analysis;
    try {
      analysis = await analyzer.analyze(parsed.data.text);
    } catch (error) {
      if (error instanceof AnalysisError) {
        request.log.error(error, "Lead analysis failed");
        return reply
          .code(502)
          .send({ error: "Lead analysis is temporarily unavailable" });
      }
      throw error;
    }

    const lead = await store.create(parsed.data.text, analysis);
    return reply.code(201).send(lead);
  });

  app.get("/api/leads", async () => store.list());

  return app;
}
