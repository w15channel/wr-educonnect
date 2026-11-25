import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { recalculateScores } from '../../shared/recalculateScores.js';

Deno.serve((req) => recalculateScores(req, createClientFromRequest));
