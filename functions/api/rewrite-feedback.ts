import { rewriteFeedback, type FeedbackEnv } from '../../server/rewrite-feedback';

export function onRequest({ request, env }: { request: Request; env: FeedbackEnv }) {
  return rewriteFeedback(request, env);
}
