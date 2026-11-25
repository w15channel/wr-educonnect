import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { handleAdminReport } from '../../shared/adminReport.js';
import { buildAllScoreAuditReport } from '../../shared/scoreReports.js';

Deno.serve((req) => handleAdminReport(req, createClientFromRequest, buildAllScoreAuditReport));
