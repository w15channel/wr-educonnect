# Certificados Canva por curso

Cada curso do portal tem **um design próprio no Canva**, dentro da pasta
**“WR EduConnect — Certificados por Curso”**, criado a partir da arte exclusiva
do curso (`public/certificates/<slug>.jpg`; o TCC usa o fundo oficial).

## Identidade representada em cada certificado

Todo certificado emitido pelo site carrega duas identidades:

1. **WR-EDU Instituto de Desenvolvimento Humano** (entidade emissora) —
   azul-marinho `#1a2d5a` e dourado `#c9a227`, nome legal e CNPJ no selo do
   topo da frente e no cabeçalho do verso (“Registro Acadêmico”).
2. **Identidade do curso** — cor do tema do portal (versão viva no painel e
   versão escurecida para impressão), divisão (Profissionalizante/Educacional),
   lema do curso impresso na frente/verso e motivo visual da arte no Canva
   (ex.: divã na Psicanálise, bússola na Logoterapia, lótus no Mindfulness).

A fonte única dessas informações é `src/lib/certificateIdentity.js`
(`WR_ENTITY`, `CERTIFICATE_IDENTITIES`, `CANVA_LINKS_BY_COURSE`), derivada de
`PORTAL_COURSES`. `CertificateFront`/`CertificateBack` consomem essa identidade.

## Como usar no site

- Página **Gerar Certificado** (`/gerar-certificado`, admin):
  - aba **Certificados Canva**: grade dos 30 cursos com arte, cores, lema,
    motivo visual e status do vínculo. **Abrir no Canva** abre o design do
    curso para edição; **Usar no gerador** aplica a identidade ao certificado.
  - no formulário, o seletor **“Curso do portal”** troca a identidade inteira
    (arte, cor, nome oficial e textos de conclusão) de uma vez.
  - ao **Salvar**, o registro guarda `course_slug` e `template_id` =
    ID do design do Canva daquele curso.
- Página **Meu Certificado** (aluno): a frente/verso são renderizados com a
  mesma identidade do curso do registro — PDF (frente + verso) e PNG continuam
  sendo gerados no navegador, em alta resolução, com QR Code de verificação.

## Como editar ou trocar um design no Canva

A conta conectada não tem Canva Enterprise (brand templates/autofill), então
cada curso é um design editável, não um template de preenchimento automático.
Para evoluir um certificado:

1. Abra o design do curso pela aba **Certificados Canva** (ou pela pasta).
2. Edite a arte/textos no Canva e salve.
3. Se criar um design novo, vincule o novo ID no painel (ícone de link no
   card — fica salvo naquele navegador) ou atualize `designId`/`assetId` em
   `CANVA_LINKS_BY_COURSE` (`src/lib/certificateIdentity.js`) para valer no
   código para todos.

> Observação: a exportação oficial do certificado (PDF/PNG com nome do aluno,
> carga horária e QR) é feita pelo site, sobre a arte do curso — os dados do
> aluno nunca precisam ir para o Canva.
