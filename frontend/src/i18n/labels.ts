import { Locale } from '../types';

export const labels: Record<Locale, Record<string, string>> = {
  'en-US': {
    // Page titles & headings
    title: 'Solar Feasibility Agent',
    subtitle: 'Quick site assessment for commercial solar projects',

    // Chat UI
    placeholder: 'Describe your site (e.g., "Logistics DC Rotterdam, 20,000 m², grid congestion issue")',
    send: 'Assess',
    clear: 'Clear',

    // Progress events
    'run.started': 'Starting assessment...',
    'tool.started:lookup_grid_congestion': 'Checking grid congestion...',
    'tool.started:estimate_roof_capacity': 'Estimating roof capacity...',
    'tool.started:find_similar_projects': 'Finding similar projects...',
    'tool.started:generate_feasibility_brief': 'Generating feasibility brief...',
    'tool.completed': 'Completed',
    'tool.failed': 'Tool failed — continuing with available data',
    'brief.generated': 'Brief ready',
    'run.completed': 'Assessment complete',

    // Brief card
    briefTitle: 'Feasibility Brief',
    executiveSummary: 'Executive Summary',
    gridAssessment: 'Grid Assessment',
    solarPotential: 'Solar Potential',
    nextSteps: 'Next Steps',
    references: 'Similar Projects',
    disclaimer: 'Disclaimer',

    // Buttons
    approveBtnText: 'Send to Sales',
    confirmApprove: 'Confirm approval',
    approved: 'Approved!',

    // Error messages
    errorProcessing: 'Error processing request',
    errorNetwork: 'Network error',
    errorTimeout: 'Request timed out',

    // Status badges
    congestionLow: 'Low',
    congestionMedium: 'Medium',
    congestionHigh: 'High',
  },
  'nl-NL': {
    // Page titles & headings
    title: 'Zon Haalbaarheid Agent',
    subtitle: 'Snelle sitebeoordeling voor commerciële zonneprojjecten',

    // Chat UI
    placeholder: 'Beschrijf uw site (bijv. "Logistiek DC Rotterdam, 20.000 m², netcongestie")',
    send: 'Beoordeel',
    clear: 'Wissen',

    // Progress events
    'run.started': 'Beoordeling starten...',
    'tool.started:lookup_grid_congestion': 'Netcongestie controleren...',
    'tool.started:estimate_roof_capacity': 'Dakkapaciteit schatten...',
    'tool.started:find_similar_projects': 'Vergelijkbare projecten zoeken...',
    'tool.started:generate_feasibility_brief': 'Haalbaarheidsrapport genereren...',
    'tool.completed': 'Voltooid',
    'tool.failed': 'Tool mislukt — verdergaan met beschikbare gegevens',
    'brief.generated': 'Rapport gereed',
    'run.completed': 'Beoordeling voltooid',

    // Brief card
    briefTitle: 'Haalbaarheidsrapport',
    executiveSummary: 'Samenvatting',
    gridAssessment: 'Netbeoordeling',
    solarPotential: 'Zonpotentieel',
    nextSteps: 'Vervolgstappen',
    references: 'Vergelijkbare Projecten',
    disclaimer: 'Disclaimer',

    // Buttons
    approveBtnText: 'Verzenden naar verkoop',
    confirmApprove: 'Goedkeuring bevestigen',
    approved: 'Goedgekeurd!',

    // Error messages
    errorProcessing: 'Fout bij verwerking',
    errorNetwork: 'Netwerkfout',
    errorTimeout: 'Aanvraag verlopen',

    // Status badges
    congestionLow: 'Laag',
    congestionMedium: 'Gemiddeld',
    congestionHigh: 'Hoog',
  },
};

export function getLabel(locale: Locale, key: string): string {
  return labels[locale][key] || labels['en-US'][key] || key;
}
