# Direito Angola — v0.1.0

PWA demonstrativa de educação e pesquisa jurídica orientada para Angola.

## Incluído
- Interface responsiva para telemóvel e computador.
- Biblioteca inicial por áreas do Direito, com pesquisa.
- Percurso introdutório e progresso local.
- Simulação didática de um caso laboral.
- Guias de estrutura de documentos jurídicos.
- Áreas reservadas para IA e jurisprudência.
- Manifesto PWA e cache offline básico.

## Executar
Publicar os ficheiros num serviço HTTPS (por exemplo, GitHub Pages ou Vercel) para testar instalação PWA e service worker.

## Estado e limites
- Autenticação e perfis ainda não ligados ao Supabase.
- IA ainda não integrada.
- O catálogo não contém o texto integral dos diplomas nem confirma a sua vigência.
- Jurisprudência ainda não publicada.
- Não inserir documentos confidenciais nesta versão.
- Material educativo; não substitui aconselhamento jurídico.

## Próximas etapas
1. Integrar autenticação Supabase e perfis.
2. Ligar os conteúdos publicados à base de dados com RLS.
3. Criar painel administrativo e fluxo de revisão documental.
4. Publicar legislação apenas com fonte oficial, versão e data de verificação.
5. Integrar IA por função segura no servidor, sem expor segredos no navegador.