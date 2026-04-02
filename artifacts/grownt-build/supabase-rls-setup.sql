-- ============================================================
-- GROWNT BUILD — Script de Permissões RLS para Supabase
-- Execute este script no SQL Editor do Supabase
-- ============================================================
-- Este script configura as políticas de segurança (RLS) para
-- permitir que o sistema Grownt Build funcione com a anon key.
-- 
-- IMPORTANTE: Em produção, estas políticas devem ser refinadas
-- para usar autenticação JWT do Keycloak. Por enquanto, estamos
-- liberando acesso via anon key para desenvolvimento.
-- ============================================================

-- =====================
-- 1. PERFIS_USUARIO
-- =====================
-- Leitura, inserção e atualização (sync de perfil no login)
ALTER TABLE perfis_usuario ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "perfis_usuario_select_anon" ON perfis_usuario;
CREATE POLICY "perfis_usuario_select_anon" ON perfis_usuario
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "perfis_usuario_insert_anon" ON perfis_usuario;
CREATE POLICY "perfis_usuario_insert_anon" ON perfis_usuario
  FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "perfis_usuario_update_anon" ON perfis_usuario;
CREATE POLICY "perfis_usuario_update_anon" ON perfis_usuario
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- =====================
-- 2. OBRAS
-- =====================
-- Leitura e inserção (cadastro de novas obras)
ALTER TABLE obras ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "obras_select_anon" ON obras;
CREATE POLICY "obras_select_anon" ON obras
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "obras_insert_anon" ON obras;
CREATE POLICY "obras_insert_anon" ON obras
  FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "obras_update_anon" ON obras;
CREATE POLICY "obras_update_anon" ON obras
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- =====================
-- 3. OBRA_MEMBROS
-- =====================
-- Leitura (verificar se usuario é membro da obra)
ALTER TABLE obra_membros ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "obra_membros_select_anon" ON obra_membros;
CREATE POLICY "obra_membros_select_anon" ON obra_membros
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "obra_membros_insert_anon" ON obra_membros;
CREATE POLICY "obra_membros_insert_anon" ON obra_membros
  FOR INSERT TO anon WITH CHECK (true);

-- =====================
-- 4. ETAPAS
-- =====================
-- Leitura, inserção e atualização (gestão de etapas da obra)
ALTER TABLE etapas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "etapas_select_anon" ON etapas;
CREATE POLICY "etapas_select_anon" ON etapas
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "etapas_insert_anon" ON etapas;
CREATE POLICY "etapas_insert_anon" ON etapas
  FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "etapas_update_anon" ON etapas;
CREATE POLICY "etapas_update_anon" ON etapas
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- =====================
-- 5. AVANCOS_FISICOS
-- =====================
-- Leitura e inserção (registrar avanço físico)
ALTER TABLE avancos_fisicos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "avancos_fisicos_select_anon" ON avancos_fisicos;
CREATE POLICY "avancos_fisicos_select_anon" ON avancos_fisicos
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "avancos_fisicos_insert_anon" ON avancos_fisicos;
CREATE POLICY "avancos_fisicos_insert_anon" ON avancos_fisicos
  FOR INSERT TO anon WITH CHECK (true);

-- =====================
-- 6. LANCAMENTOS_FINANCEIROS
-- =====================
-- Leitura, inserção e atualização (gestão financeira)
ALTER TABLE lancamentos_financeiros ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "lancamentos_financeiros_select_anon" ON lancamentos_financeiros;
CREATE POLICY "lancamentos_financeiros_select_anon" ON lancamentos_financeiros
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "lancamentos_financeiros_insert_anon" ON lancamentos_financeiros;
CREATE POLICY "lancamentos_financeiros_insert_anon" ON lancamentos_financeiros
  FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "lancamentos_financeiros_update_anon" ON lancamentos_financeiros;
CREATE POLICY "lancamentos_financeiros_update_anon" ON lancamentos_financeiros
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- =====================
-- 7. SOLICITACOES_COMPRA
-- =====================
-- Leitura, inserção e atualização (workflow de compras)
ALTER TABLE solicitacoes_compra ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "solicitacoes_compra_select_anon" ON solicitacoes_compra;
CREATE POLICY "solicitacoes_compra_select_anon" ON solicitacoes_compra
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "solicitacoes_compra_insert_anon" ON solicitacoes_compra;
CREATE POLICY "solicitacoes_compra_insert_anon" ON solicitacoes_compra
  FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "solicitacoes_compra_update_anon" ON solicitacoes_compra;
CREATE POLICY "solicitacoes_compra_update_anon" ON solicitacoes_compra
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- =====================
-- 8. ITENS_SOLICITACAO
-- =====================
-- Leitura, inserção e deleção (itens de cada solicitação)
ALTER TABLE itens_solicitacao ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "itens_solicitacao_select_anon" ON itens_solicitacao;
CREATE POLICY "itens_solicitacao_select_anon" ON itens_solicitacao
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "itens_solicitacao_insert_anon" ON itens_solicitacao;
CREATE POLICY "itens_solicitacao_insert_anon" ON itens_solicitacao
  FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "itens_solicitacao_delete_anon" ON itens_solicitacao;
CREATE POLICY "itens_solicitacao_delete_anon" ON itens_solicitacao
  FOR DELETE TO anon USING (true);

-- =====================
-- 9. FORNECEDORES
-- =====================
-- Leitura, inserção e atualização (cadastro de fornecedores)
ALTER TABLE fornecedores ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "fornecedores_select_anon" ON fornecedores;
CREATE POLICY "fornecedores_select_anon" ON fornecedores
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "fornecedores_insert_anon" ON fornecedores;
CREATE POLICY "fornecedores_insert_anon" ON fornecedores
  FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "fornecedores_update_anon" ON fornecedores;
CREATE POLICY "fornecedores_update_anon" ON fornecedores
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- =====================
-- 10. CATEGORIAS_DESPESA
-- =====================
-- Apenas leitura (listagem de categorias)
ALTER TABLE categorias_despesa ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "categorias_despesa_select_anon" ON categorias_despesa;
CREATE POLICY "categorias_despesa_select_anon" ON categorias_despesa
  FOR SELECT TO anon USING (true);

-- ============================================================
-- VIEWS — Conceder acesso de leitura para o role anon
-- ============================================================
-- As views já herdam permissões das tabelas base, mas caso
-- existam como SECURITY DEFINER, garantimos acesso:

GRANT SELECT ON vw_resumo_obra TO anon;
GRANT SELECT ON vw_detalhe_etapas TO anon;

-- ============================================================
-- VERIFICAÇÃO
-- ============================================================
-- Para verificar se as políticas foram criadas corretamente,
-- execute:
--
-- SELECT schemaname, tablename, policyname, permissive, roles, cmd
-- FROM pg_policies
-- WHERE roles::text LIKE '%anon%'
-- ORDER BY tablename, cmd;
-- ============================================================
