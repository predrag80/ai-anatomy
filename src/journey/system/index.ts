import type { Story } from '../stories';
import { choice } from './choice';
import { harness } from './harness';
import { pipelines } from './pipelines';

/** System design in three animated parts, in learning order. They live at /system-design/<id>/. */
export const systemStories: Story[] = [pipelines, harness, choice];
