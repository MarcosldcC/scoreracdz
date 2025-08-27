-- Create teams table
CREATE TABLE IF NOT EXISTS public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  school TEXT NOT NULL,
  category team_category NOT NULL,
  primary_color TEXT NOT NULL DEFAULT '#3B82F6',
  secondary_color TEXT DEFAULT '#1E40AF',
  icon_name TEXT DEFAULT 'robot',
  coach_name TEXT NOT NULL,
  coach_email TEXT NOT NULL,
  coach_phone TEXT,
  members_count INTEGER NOT NULL DEFAULT 1,
  tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_members_count CHECK (members_count > 0 AND members_count <= 10),
  CONSTRAINT valid_colors CHECK (
    primary_color ~ '^#[0-9A-Fa-f]{6}$' AND 
    (secondary_color IS NULL OR secondary_color ~ '^#[0-9A-Fa-f]{6}$')
  )
);

-- Create unique constraint for team names within tournaments
CREATE UNIQUE INDEX teams_name_tournament_unique ON public.teams(name, tournament_id);

-- Enable RLS
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

-- RLS Policies for teams
CREATE POLICY "Anyone can view teams in active tournaments" ON public.teams
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.tournaments 
      WHERE id = tournament_id AND status = 'ACTIVE'
    )
  );

CREATE POLICY "Admins can manage all teams" ON public.teams
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

CREATE POLICY "Team creators can manage their teams" ON public.teams
  FOR ALL USING (created_by = auth.uid());

-- Create trigger for updated_at
CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON public.teams
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
