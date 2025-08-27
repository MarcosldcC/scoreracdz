-- Create view for team rankings
CREATE OR REPLACE VIEW public.team_rankings AS
SELECT 
  t.id,
  t.name,
  t.school,
  t.category,
  t.primary_color,
  t.secondary_color,
  t.icon_name,
  t.tournament_id,
  COALESCE(SUM(
    CASE 
      WHEN e.status = 'COMPLETED' THEN 
        (s.score::DECIMAL / c.max_score) * c.weight * 100
      ELSE 0 
    END
  ), 0) as total_score,
  COUNT(CASE WHEN e.status = 'COMPLETED' THEN 1 END) as completed_evaluations,
  COUNT(e.id) as total_evaluations,
  CASE 
    WHEN COUNT(e.id) = 0 THEN 0
    ELSE (COUNT(CASE WHEN e.status = 'COMPLETED' THEN 1 END)::DECIMAL / COUNT(e.id)) * 100
  END as completion_percentage
FROM public.teams t
LEFT JOIN public.evaluations e ON t.id = e.team_id
LEFT JOIN public.scores s ON e.id = s.evaluation_id
LEFT JOIN public.criteria c ON s.criteria_id = c.id
GROUP BY t.id, t.name, t.school, t.category, t.primary_color, t.secondary_color, t.icon_name, t.tournament_id
ORDER BY total_score DESC, completion_percentage DESC, t.name;

-- Create function to get team details with scores
CREATE OR REPLACE FUNCTION public.get_team_evaluation_details(team_uuid UUID)
RETURNS TABLE (
  area evaluation_area,
  area_score DECIMAL,
  max_area_score DECIMAL,
  completion_status TEXT,
  judge_name TEXT,
  evaluation_notes TEXT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    e.area,
    COALESCE(SUM((s.score::DECIMAL / c.max_score) * c.weight * 100), 0) as area_score,
    SUM(c.weight * 100) as max_area_score,
    CASE 
      WHEN COUNT(CASE WHEN e.status = 'COMPLETED' THEN 1 END) = COUNT(e.id) THEN 'COMPLETED'
      WHEN COUNT(CASE WHEN e.status = 'IN_PROGRESS' THEN 1 END) > 0 THEN 'IN_PROGRESS'
      ELSE 'PENDING'
    END as completion_status,
    STRING_AGG(DISTINCT u.name, ', ') as judge_name,
    STRING_AGG(DISTINCT e.notes, ' | ') as evaluation_notes
  FROM public.evaluations e
  LEFT JOIN public.scores s ON e.id = s.evaluation_id
  LEFT JOIN public.criteria c ON s.criteria_id = c.id
  LEFT JOIN public.users u ON e.judge_id = u.id
  WHERE e.team_id = team_uuid
  GROUP BY e.area
  ORDER BY e.area;
END;
$$;

-- Enable RLS on the view
ALTER VIEW public.team_rankings SET (security_invoker = true);
