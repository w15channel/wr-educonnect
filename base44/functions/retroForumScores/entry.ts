import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { handleAdminReport } from '../../shared/adminReport.js';
import { buildRetroForumReport } from '../../shared/scoreReports.js';

// A implementação anterior copiava o mesmo total a todas as matrículas.
// Até uma revisão das regras, esta função fornece apenas um relatório.
Deno.serve((req) => handleAdminReport(req, createClientFromRequest, buildRetroForumReport));
