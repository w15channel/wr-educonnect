# Vídeos de Terapia Comportamental — roteiro de correção

## Situação

O catálogo **local** foi preparado com os cinco vídeos históricos do canal WR Mídia no módulo 1 e sem seleções nos módulos 2–10. Isso **não modifica o site nem o banco Base44**. Os registros atuais de `RecordedLesson`, a versão implantada e a reprodução dos vídeos não foram verificados; não se deve afirmar que a correção já ocorreu no portal.

Os vínculos abaixo foram recuperados de uma cópia histórica e conferidos com títulos e canal no YouTube. Essa evidência não garante que os vídeos ainda possam ser incorporados ou reproduzidos por alunos.

| Módulo 1 | URL original |
| --- | --- |
| Aula 1 | https://www.youtube.com/watch?v=Yh49-xNJktk |
| Aula 2 | https://youtu.be/Hx5uDYor3WU |
| Aula 3 | https://youtube.com/live/ldnoj0X6St4 |
| Aula 4 | https://youtube.com/live/46rjHtyY34Q |
| Aula 5 | https://youtu.be/a9Ud_bXLFNM |

## Como aplicar manualmente no site real

Estas instruções dependem de a versão publicada oferecer edição administrativa de aulas. A interface e as permissões reais não foram conferidas. Não envie senhas, tokens, códigos de acesso ou dados de alunos para esta conversa.

1. Entre no **portal Base44 real** com uma conta autorizada e abra as aulas de **Terapia Comportamental**. Antes de modificar, guarde em local privado uma cópia dos campos das aulas que serão alteradas, para permitir retorno. Não é necessário copiar dados de alunos.
2. No **módulo 1**, confira a identidade de cada aula, abra sua edição (ícone de lápis, se disponível), substitua **somente a URL do vídeo** pela URL correspondente da tabela e salve. Se a capa for uma miniatura automática do vídeo substituído, atualize-a ou limpe-a; preserve capas personalizadas e os demais campos. Se não for possível identificar com segurança uma aula, não crie uma duplicata: revise o vínculo primeiro.
3. Nos **módulos 2 a 10**, abra cada aula, confira que ela pertence a TC e limpe o campo de URL de vídeo. Se a capa for a miniatura automática daquele vídeo, ela também pode ser limpa. Preserve aulas, apostila, resumos, progresso, materiais, ordem, visibilidade e outros cursos; **não exclua os registros**. Verifique separadamente se há vídeos em links de material externo, suporte ou pesquisa: não apague outros materiais sem identificar o conteúdo.
4. Confira a visualização do aluno: os cinco vídeos do módulo 1 devem abrir e reproduzir, e as aulas dos módulos 2–10 não devem oferecer os vídeos retirados. A reprodução incorporada depende das configurações do YouTube e precisa de teste real. Confira também aulas ocultas, vínculos duplicados ou módulos sem número, se existirem.
5. Evite usar qualquer botão antigo de importação/sincronização de vídeos até confirmar qual versão está implantada: uma versão anterior pode republicar seleções ou alterar outros campos. Caso as telas sejam diferentes ou um salvamento falhe, pare e revise antes de continuar.

## Preparação local para futura publicação

O código local contém prévias administrativas separadas para restaurar os links identificados do módulo 1 e retirar os links identificados dos módulos 2–10. As prévias não gravam; a confirmação relê os dados. A restauração não cria aulas e preserva títulos, descrições, tipos, visibilidade e capas personalizadas. A retirada não exclui aulas nem progresso. Vínculos ambíguos, aulas ocultas e possíveis vídeos em outros campos exigem revisão manual.

A consulta administrativa de TC é feita sem filtro de curso e os planos aplicam o escopo em memória, para não depender do tratamento de `course` ausente no filtro. O limite, a paginação, a implantação e o comportamento do servidor Base44 não foram validados. A prévia mostra apenas o que for retornado; a operação é sequencial, pode ser parcial e não elimina concorrência após a releitura. O handler local `adminSave` exige administrador nativo do Base44, e sua implantação atual é desconhecida. Esses botões **não estão disponíveis no portal real apenas por existirem no código local**.

**Verificação local:** 589 testes passaram, assim como lint e build. Os testes de edição usam dados simulados e não acessam o Base44. O build informou ausência de `VITE_BASE44_APP_ID`; a última checagem de tipos do projeto falhou com 329 diagnósticos. Nada disso comprova implantação ou reprodução no site.
