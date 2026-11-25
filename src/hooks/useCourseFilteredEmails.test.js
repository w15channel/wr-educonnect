import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ session: null }));
vi.mock('@/lib/CustomAuthContext', () => ({ useCustomAuth: () => ({ session: state.session }) }));
import useCourseFilteredEmails from './useCourseFilteredEmails';

let result;
function Probe({ session }) {
  result = useCourseFilteredEmails(session);
  return null;
}

beforeEach(() => { state.session = null; result = undefined; });

describe('curso ativo da sessão', () => {
  it('não infere curso pelo prefixo e aceita uma sessão fornecida pela página', async () => {
    state.session = { course: 'psicanalise', code: 'EDU-LEGADO' };
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(Probe)); });
    expect(result.course).toBe('psicanalise');
    await act(async () => { renderer.update(React.createElement(Probe, { session: { course: 'tcc', code: 'PSI-ANTIGO' } })); });
    expect(result.course).toBe('tcc');
    await act(async () => { renderer.unmount(); });
  });
});
