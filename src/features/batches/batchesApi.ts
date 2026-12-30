import { z } from 'zod';
import { getJson } from '../../lib/getJson';
import { withLanguage } from '../../lib/withLanguage';

const overviewSchema = z.object({
  stages: z.array(z.object({ id: z.string(), label: z.string(), progress: z.number(), count: z.number() })),
  batches: z.array(
    z.object({
      batchNumber: z.string(),
      stageId: z.string(),
      receivedWeight: z.number(),
      dispatchedWeight: z.number(),
      steps: z.array(z.object({ id: z.string(), label: z.string(), createdAt: z.string(), detail: z.string() })),
    }),
  ),
});

export type Overview = z.infer<typeof overviewSchema>;
export type BatchStep = Overview['batches'][number]['steps'][number];

export async function getOverview(): Promise<Overview> {
  return overviewSchema.parse(await getJson(withLanguage('/api/batches'), 'Could not load the batches.'));
}
