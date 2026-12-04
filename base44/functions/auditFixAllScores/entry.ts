import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { handleAdminReport } from '../../shared/adminReport.js';
import { buildBatchScoreAuditReport } from '../../shared/scoreReports.js';

// Compatibilidade com o nome antigo: somente relatório, sem correções.
Deno.serve((req) => handleAdminReport(req, createClientFromRequest, buildBatchScoreAuditReport));
