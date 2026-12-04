import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { deleteStudentData } from '../../shared/deleteStudentData.js';

// A remoção de um único código na interface não chama esta operação global.
Deno.serve((req) => deleteStudentData(req, createClientFromRequest));
