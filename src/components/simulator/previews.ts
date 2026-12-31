import type { ComponentType } from 'react';
import type { ProjectSpec } from '../../data/project-schema';
import InspectorApp from './InspectorApp';
import OrdersApp from './OrdersApp';
import SequencerApp from './SequencerApp';
import SupportApp from './SupportApp';

export interface PreviewProps { features: string[]; bug?: string; fixed: boolean; step: number; done: boolean }

/** Preview apps by `preview.kind`. They stay mounted for the whole project, so what the reader made is kept. */
export const previews: Record<ProjectSpec['preview']['kind'], ComponentType<PreviewProps>> = { sequencer: SequencerApp, orders: OrdersApp, support: SupportApp, inspector: InspectorApp };
