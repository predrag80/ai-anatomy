import type { Station, World } from '../engine';
import { agents } from './agents';
import { context } from './context';
import { data } from './data';
import { foundations } from './foundations';
import { infrastructure } from './infrastructure';
import { models } from './models';
import { production } from './production';
import { security } from './security';

export interface Story { id: string; title: string; world: World; stations: Station[] }
/** One animated story per layer, in learning order. The id is the layer it explains. */
export const stories: Story[] = [foundations, data, infrastructure, models, context, agents, production, security];
