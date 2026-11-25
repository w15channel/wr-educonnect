import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { syncEduCodes } from '../../shared/syncEduCodes.js';

Deno.serve((req) => syncEduCodes(req, createClientFromRequest));
