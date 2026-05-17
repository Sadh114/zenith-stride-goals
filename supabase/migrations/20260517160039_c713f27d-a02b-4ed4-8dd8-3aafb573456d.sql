
-- ============== ENUMS ==============
CREATE TYPE public.app_role AS ENUM ('employee','manager','admin');
CREATE TYPE public.goal_status AS ENUM ('draft','submitted','approved','rejected','rework','locked','completed');
CREATE TYPE public.goal_progress AS ENUM ('not_started','on_track','at_risk','completed');
CREATE TYPE public.uom_type AS ENUM ('min','max','timeline','zero','percentage');
CREATE TYPE public.cycle_phase AS ENUM ('planning','q1','q2','q3','q4','closed');

-- ============== DEPARTMENTS ==============
CREATE TABLE public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============== PROFILES ==============
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  job_title TEXT,
  department_id UUID REFERENCES public.departments(id),
  manager_id UUID REFERENCES public.profiles(id),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============== USER ROLES ==============
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.is_manager_of(_manager UUID, _employee UUID)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = _employee AND manager_id = _manager)
$$;

-- ============== GOAL CYCLES ==============
CREATE TABLE public.goal_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  fiscal_year INT NOT NULL,
  current_phase public.cycle_phase NOT NULL DEFAULT 'planning',
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============== GOALS ==============
CREATE TABLE public.goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  cycle_id UUID NOT NULL REFERENCES public.goal_cycles(id),
  thrust_area TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  uom public.uom_type NOT NULL,
  uom_label TEXT,
  target NUMERIC NOT NULL,
  achievement NUMERIC NOT NULL DEFAULT 0,
  weightage INT NOT NULL CHECK (weightage BETWEEN 10 AND 100),
  status public.goal_status NOT NULL DEFAULT 'draft',
  progress public.goal_progress NOT NULL DEFAULT 'not_started',
  is_locked BOOLEAN NOT NULL DEFAULT false,
  is_shared BOOLEAN NOT NULL DEFAULT false,
  shared_parent_id UUID REFERENCES public.goals(id),
  due_date TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.goals (owner_id);
CREATE INDEX ON public.goals (cycle_id);
CREATE INDEX ON public.goals (status);

-- ============== CHECK-INS ==============
CREATE TABLE public.checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id UUID NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
  phase public.cycle_phase NOT NULL,
  achievement NUMERIC NOT NULL,
  progress public.goal_progress NOT NULL,
  note TEXT,
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.checkins (goal_id);

-- ============== COMMENTS ==============
CREATE TABLE public.comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id UUID NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id),
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.comments (goal_id);

-- ============== AUDIT LOGS ==============
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id),
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  action TEXT NOT NULL,
  before JSONB,
  after JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.audit_logs (entity_type, entity_id);
CREATE INDEX ON public.audit_logs (actor_id);

-- ============== NOTIFICATIONS ==============
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  link TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.notifications (user_id, is_read);

-- ============== TRIGGERS ==============
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_goals_updated BEFORE UPDATE ON public.goals
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- New user -> profile + employee role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1)),
    NEW.email
  );
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'employee');
  RETURN NEW;
END $$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============== RLS ==============
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- departments: readable to authenticated
CREATE POLICY "dept_read" ON public.departments FOR SELECT TO authenticated USING (true);
CREATE POLICY "dept_admin_write" ON public.departments FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- goal_cycles
CREATE POLICY "cycles_read" ON public.goal_cycles FOR SELECT TO authenticated USING (true);
CREATE POLICY "cycles_admin_write" ON public.goal_cycles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- profiles
CREATE POLICY "profiles_self_read" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(),'manager') OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "profiles_self_update" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_admin_all" ON public.profiles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- user_roles
CREATE POLICY "roles_self_read" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "roles_admin_write" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- goals
CREATE POLICY "goals_owner_read" ON public.goals FOR SELECT TO authenticated
  USING (
    owner_id = auth.uid()
    OR public.is_manager_of(auth.uid(), owner_id)
    OR public.has_role(auth.uid(),'admin')
  );
CREATE POLICY "goals_owner_insert" ON public.goals FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid());
CREATE POLICY "goals_owner_update" ON public.goals FOR UPDATE TO authenticated
  USING (
    (owner_id = auth.uid() AND is_locked = false)
    OR public.is_manager_of(auth.uid(), owner_id)
    OR public.has_role(auth.uid(),'admin')
  );
CREATE POLICY "goals_owner_delete" ON public.goals FOR DELETE TO authenticated
  USING (owner_id = auth.uid() AND status IN ('draft','rework'));

-- checkins
CREATE POLICY "checkins_read" ON public.checkins FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.goals g WHERE g.id = goal_id AND (
      g.owner_id = auth.uid() OR public.is_manager_of(auth.uid(), g.owner_id) OR public.has_role(auth.uid(),'admin')
    ))
  );
CREATE POLICY "checkins_owner_write" ON public.checkins FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.goals g WHERE g.id = goal_id AND g.owner_id = auth.uid())
  );

-- comments
CREATE POLICY "comments_read" ON public.comments FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.goals g WHERE g.id = goal_id AND (
      g.owner_id = auth.uid() OR public.is_manager_of(auth.uid(), g.owner_id) OR public.has_role(auth.uid(),'admin')
    ))
  );
CREATE POLICY "comments_write" ON public.comments FOR INSERT TO authenticated
  WITH CHECK (author_id = auth.uid());

-- audit_logs (admin read)
CREATE POLICY "audit_admin_read" ON public.audit_logs FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin'));

-- notifications
CREATE POLICY "notif_owner_read" ON public.notifications FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "notif_owner_update" ON public.notifications FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ============== SEED ==============
INSERT INTO public.departments (name, code) VALUES
  ('Engineering','ENG'),
  ('Product','PRD'),
  ('Design','DES'),
  ('People & Culture','HR'),
  ('Revenue','REV'),
  ('Operations','OPS');

INSERT INTO public.goal_cycles (name, fiscal_year, current_phase, starts_at, ends_at, is_active)
VALUES ('FY26 Performance Cycle', 2026, 'planning', '2026-04-01', '2027-03-31', true);
