import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { handleAdminReport } from '../../shared/adminReport.js';
import { buildSecurityAuditReport } from '../../shared/securityAudit.js';

// A manutenção legada copiava pontuações entre cursos e declarava segurança
// sem verificá-la. Nenhum cache, perfil ou configuração é alterado aqui.
Deno.serve((req) => handleAdminReport(req, createClientFromRequest, async (entities) => ({
  ...await buildSecurityAuditReport(entities),
  checkedAreas: ['pontuações'],
  repaired: [],
})));
