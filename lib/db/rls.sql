-- Row Level Security policies for FR-04 (data isolation per user).
-- Apply via Supabase Dashboard → SQL Editor → New query → paste → Run.
-- This file is idempotent: safe to re-run.

-- ============================================================
-- friends — directly owned (has user_id)
-- ============================================================
ALTER TABLE public.friends ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own friends" ON public.friends;
CREATE POLICY "Users manage own friends"
  ON public.friends FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================
-- expenses — directly owned (has user_id)
-- ============================================================
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own expenses" ON public.expenses;
CREATE POLICY "Users manage own expenses"
  ON public.expenses FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================
-- payments — directly owned (has user_id)
-- ============================================================
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own payments" ON public.payments;
CREATE POLICY "Users manage own payments"
  ON public.payments FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================
-- shared_groups — indirectly owned (belongs to an expense)
-- ============================================================
ALTER TABLE public.shared_groups ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage shared_groups in own expenses" ON public.shared_groups;
CREATE POLICY "Users manage shared_groups in own expenses"
  ON public.shared_groups FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.expenses
      WHERE expenses.id = shared_groups.expense_id
        AND expenses.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.expenses
      WHERE expenses.id = shared_groups.expense_id
        AND expenses.user_id = auth.uid()
    )
  );

-- ============================================================
-- shared_group_members — indirectly owned (two levels deep)
-- ============================================================
ALTER TABLE public.shared_group_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage shared_group_members in own expenses" ON public.shared_group_members;
CREATE POLICY "Users manage shared_group_members in own expenses"
  ON public.shared_group_members FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.shared_groups
      JOIN public.expenses ON expenses.id = shared_groups.expense_id
      WHERE shared_groups.id = shared_group_members.shared_group_id
        AND expenses.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.shared_groups
      JOIN public.expenses ON expenses.id = shared_groups.expense_id
      WHERE shared_groups.id = shared_group_members.shared_group_id
        AND expenses.user_id = auth.uid()
    )
  );

-- ============================================================
-- individual_amounts — indirectly owned (belongs to an expense)
-- ============================================================
ALTER TABLE public.individual_amounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage individual_amounts in own expenses" ON public.individual_amounts;
CREATE POLICY "Users manage individual_amounts in own expenses"
  ON public.individual_amounts FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.expenses
      WHERE expenses.id = individual_amounts.expense_id
        AND expenses.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.expenses
      WHERE expenses.id = individual_amounts.expense_id
        AND expenses.user_id = auth.uid()
    )
  );

-- ============================================================
-- splits — indirectly owned (belongs to an expense)
-- ============================================================
ALTER TABLE public.splits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage splits in own expenses" ON public.splits;
CREATE POLICY "Users manage splits in own expenses"
  ON public.splits FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.expenses
      WHERE expenses.id = splits.expense_id
        AND expenses.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.expenses
      WHERE expenses.id = splits.expense_id
        AND expenses.user_id = auth.uid()
    )
  );