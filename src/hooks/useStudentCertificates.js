import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { loadStudentCertificates } from '@/lib/certificateRecords';

export default function useStudentCertificates(session, enabled = true) {
  return useQuery({
    queryKey: ['my-certificates', session?.email || '', session?.code || ''],
    queryFn: () => loadStudentCertificates(base44.entities.CertificateRecord, session),
    enabled: enabled && !!(session?.email || session?.code),
    placeholderData: undefined,
  });
}
