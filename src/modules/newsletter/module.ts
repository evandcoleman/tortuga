import { getAppContext } from '@/kernel/context';
import { runDigest } from './pipeline/run';
import { createLogger } from '@/kernel/logging/logger';

const log = createLogger('newsletter.module');

export function registerNewsletterModule() {
  const ctx = getAppContext();
  if (!ctx.config.newsletter.schedule_enabled) {
    log.info('newsletter schedule disabled (schedule_enabled=false); not registering cron');
    return;
  }
  ctx.scheduler.register({
    name: 'newsletter.digest',
    cron: ctx.config.newsletter.schedule,
    timezone: ctx.config.newsletter.timezone,
    handler: async () => {
      log.info('scheduled digest firing');
      await runDigest({
        db: ctx.db, tautulli: ctx.tautulli, tmdb: ctx.tmdb, maintainerr: ctx.maintainerr, provider: ctx.email, llm: ctx.llm,
        config: ctx.config.newsletter,
        portal: ctx.config.portal,
        appUrl: ctx.env.APP_URL,
        sessionSecret: ctx.env.SESSION_SECRET,
        scheduledAt: new Date(),
      });
    },
  });
}
