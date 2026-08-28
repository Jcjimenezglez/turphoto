/** Job statuses that still need fal/queue sync (advance or promote queued). */
export const PHOTO_JOB_IN_FLIGHT_STATUSES = [
  "queued",
  "submitting",
  "provider_pending",
  "result_pending",
] as const;

export type PhotoJobInFlightStatus = (typeof PHOTO_JOB_IN_FLIGHT_STATUSES)[number];

export function photoJobNeedsAdvance(status: string | null | undefined): boolean {
  return (
    status === "queued" ||
    status === "submitting" ||
    status === "provider_pending" ||
    status === "result_pending"
  );
}

export function photoJobsNeedAdvance(jobs: Array<{ status?: string | null }>): boolean {
  return jobs.some((job) => photoJobNeedsAdvance(job.status));
}
