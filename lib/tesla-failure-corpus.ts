import {
  buildGenerationContract,
  getAnalysisFeedbackSignals,
  getQaFeedbackSignals,
  getSafeCarLabel,
  type GenerationContract,
  type PhotoAnalysis,
  type PhotoQa,
} from "@/lib/photo-analysis";

export type TeslaFailureCorpusEntry = {
  recordedAt: string;
  outcome: "accepted" | "qa_failed" | "job_failed";
  carLabel: string | null;
  modelFamily: string | null;
  generationCode: string | null;
  resolutionMode: string | null;
  originalUrl: string | null;
  enhancedUrl: string | null;
  shotId: string | null;
  background: string | null;
  lighting: string | null;
  conflictFlags: string[];
  analysisSignals: string[];
  qaSignals: string[];
  artifactFlags: string[];
  partFailures: string[];
  hardBlockReasons: string[];
  retryInstructions: string[];
  cueTuningHints: string[];
  finalQaBlockReason: string | null;
  error: string | null;
  generationContract: GenerationContract | null;
};

export function buildSessionDisagreementLog(analysis?: PhotoAnalysis | null) {
  if (!analysis || analysis.brandFamily !== "tesla") return [];

  const contract = analysis.generationContract ?? buildGenerationContract(analysis);
  const topHypothesis = analysis.identityHypotheses[0] ?? null;
  const secondHypothesis = analysis.identityHypotheses[1] ?? null;
  const delta =
    topHypothesis && secondHypothesis ? topHypothesis.score - secondHypothesis.score : topHypothesis?.score ?? 0;

  const log = [
    ...getAnalysisFeedbackSignals(analysis).map((signal) => `${signal.code}:${signal.severity}`),
    ...(contract?.conflictFlags ?? []).map((flag) => `contract:${flag}`),
  ];

  if (delta > 0 && delta < 0.12) {
    log.push(`candidate_delta:${delta.toFixed(2)}`);
  }

  return Array.from(new Set(log)).slice(0, 12);
}

export function buildTeslaFailureCorpusEntry(options: {
  analysis?: PhotoAnalysis | null;
  qa?: PhotoQa | null;
  originalUrl?: string | null;
  enhancedUrl?: string | null;
  shotId?: string | null;
  background?: string | null;
  lighting?: string | null;
  retryInstructions?: string[];
  cueTuningHints?: string[];
  finalQaBlockReason?: string | null;
  error?: string | null;
  outcome: "accepted" | "qa_failed" | "job_failed";
}) {
  const analysis = options.analysis;
  if (!analysis || analysis.brandFamily !== "tesla") return null;

  const generationContract = analysis.generationContract ?? buildGenerationContract(analysis);

  return {
    recordedAt: new Date().toISOString(),
    outcome: options.outcome,
    carLabel: getSafeCarLabel(analysis),
    modelFamily: analysis.resolvedIdentity?.modelFamily ?? analysis.model,
    generationCode: analysis.resolvedIdentity?.generationCode ?? null,
    resolutionMode: analysis.resolvedIdentity?.resolutionMode ?? null,
    originalUrl: options.originalUrl ?? null,
    enhancedUrl: options.enhancedUrl ?? null,
    shotId: options.shotId ?? null,
    background: options.background ?? null,
    lighting: options.lighting ?? null,
    conflictFlags: generationContract?.conflictFlags ?? [],
    analysisSignals: getAnalysisFeedbackSignals(analysis).map((signal) => signal.code),
    qaSignals: getQaFeedbackSignals(options.qa).map((signal) => signal.code),
    artifactFlags: options.qa?.artifactFlags ?? [],
    partFailures: options.qa?.partFailures ?? [],
    hardBlockReasons: options.qa?.hardBlockReasons ?? [],
    retryInstructions: options.retryInstructions ?? [],
    cueTuningHints: options.cueTuningHints ?? [],
    finalQaBlockReason: options.finalQaBlockReason ?? null,
    error: options.error ?? null,
    generationContract,
  } satisfies TeslaFailureCorpusEntry;
}
