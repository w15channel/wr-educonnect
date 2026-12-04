import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { handleAdminReport } from '../../shared/adminReport.js';
import { buildDuplicateScoreReport } from '../../shared/scoreReports.js';

// Compatibilidade com o nome antigo: somente relatório. Duplicatas podem
// conter avaliações e histórico que não devem ser apagados automaticamente.
Deno.serve((req) => handleAdminReport(req, createClientFromRequest, buildDuplicateScoreReport));
