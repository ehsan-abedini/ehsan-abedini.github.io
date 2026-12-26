import { GADGETS } from './toolbox-data';
import type { ToolId } from './toolbox-data';

export type ToolLanguage = 'en' | 'fa';

export type ToolStage =
  | 'planned'
  | 'in-development'
  | 'implemented';

export type ToolValidation =
  | 'pending'
  | 'validated';

export interface ToolLifecycle {
  stage: ToolStage;

  /**
   * Languages available in the operational interface.
   * Bilingual introductory text does not imply a bilingual tool.
   */
  interfaceLanguages: readonly ToolLanguage[];

  /**
   * Scientific/computational validation is separate
   * from implementation status.
   */
  validation: ToolValidation;
}

/**
 * Every catalogued tool must have explicit lifecycle metadata.
 * Adding a new GADGET without an entry here causes a TypeScript error.
 */
export const TOOL_LIFECYCLE = {
  'pabon-lasso': {
    stage: 'implemented',
    interfaceLanguages: ['fa'],
    validation: 'pending',
  },

  'sample-sizer': {
    stage: 'implemented',
    interfaceLanguages: ['fa', 'en'],
    validation: 'pending',
  },

  'cea-visualizer': {
    stage: 'planned',
    interfaceLanguages: [],
    validation: 'pending',
  },

  'smd-evaluator': {
    stage: 'planned',
    interfaceLanguages: [],
    validation: 'pending',
  },

  'reliability-engine': {
    stage: 'planned',
    interfaceLanguages: [],
    validation: 'pending',
  },

  'meta-sandbox': {
    stage: 'planned',
    interfaceLanguages: [],
    validation: 'pending',
  },
} as const satisfies Record<ToolId, ToolLifecycle>;

export const TOOL_CATALOG = GADGETS.map((gadget) => {
  const lifecycle: ToolLifecycle = TOOL_LIFECYCLE[gadget.id];

  return {
    ...gadget,
    lifecycle,
  };
});


export type CatalogTool = (typeof TOOL_CATALOG)[number];

export function findTool(
  toolId: string | undefined,
): CatalogTool | undefined {
  return TOOL_CATALOG.find((tool) => tool.id === toolId);
}

export function hasOperationalInterface(
  tool: CatalogTool,
  language: ToolLanguage,
): boolean {
  const lifecycle: ToolLifecycle = tool.lifecycle;

  return (
    lifecycle.stage === 'implemented' &&
    lifecycle.interfaceLanguages.includes(language)
  );
}
