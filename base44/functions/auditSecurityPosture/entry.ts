import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { handleAdminReport } from '../../shared/adminReport.js';
import { buildSecurityAuditReport } from '../../shared/securityAudit.js';

// Não verifica a configuração implantada nem altera dados. O agendamento só
// funciona se o Base44 fornecer uma identidade administrativa autenticada.
Deno.serve((req) => handleAdminReport(req, createClientFromRequest, buildSecurityAuditReport));
