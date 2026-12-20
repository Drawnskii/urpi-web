import { AgentCatalog } from './agent-catalog'
import { AnnouncementManager } from './announcement-manager'
import { ModelPrices } from './model-prices'

// What Urpi's staff configure, and what they only read: the notice every business sees is theirs to write; plans, the
// AI's prices and Urpi's own intentions and tools are shown, since they are billing, settings and seed data
export function PlatformConfig() {
  return (
    <div className="flex flex-col gap-8">
      <h1>Configuration</h1>
      <section aria-labelledby="notices-title" className="flex flex-col gap-3">
        <h2 id="notices-title" className="text-h3">
          Notice to every business
        </h2>
        <AnnouncementManager />
      </section>
      <section aria-labelledby="prices-title" className="flex flex-col gap-3">
        <h2 id="prices-title" className="text-h3">
          AI models and prices
        </h2>
        <ModelPrices />
        <p className="text-body-sm text-muted-foreground">
          Per million tokens, from the server’s settings (GEMINI_PRICES). Changing one is a settings change and a restart.
        </p>
      </section>
      <section aria-labelledby="catalog-title" className="flex flex-col gap-3">
        <h2 id="catalog-title" className="text-h3">
          What the agent understands and can do
        </h2>
        <AgentCatalog />
        <p className="text-body-sm text-muted-foreground">
          Urpi’s own, from the seed script (<code>python -m scripts.seed_agent_catalog</code>). A business adds its own
          intentions and turns tools off in its own settings.
        </p>
      </section>
      <section aria-labelledby="plans-title" className="flex flex-col gap-3">
        <h2 id="plans-title" className="text-h3">
          Plans and prices
        </h2>
        <p className="text-body-sm text-muted-foreground">Arrive with billing: there are no plans to configure yet.</p>
      </section>
    </div>
  )
}
