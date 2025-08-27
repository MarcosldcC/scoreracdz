-- Update evaluation system to binary criteria (completed/not completed)

-- Update evaluation areas enum (remove FIELD, keep only PROGRAMMING, IDENTITY, RESEARCH)
ALTER TYPE evaluation_area RENAME TO evaluation_area_old;
CREATE TYPE evaluation_area AS ENUM ('PROGRAMMING', 'IDENTITY', 'RESEARCH');

-- Update criteria table to use new enum and add points field
ALTER TABLE criteria 
  ALTER COLUMN area TYPE evaluation_area USING area::text::evaluation_area,
  ADD COLUMN IF NOT EXISTS points INTEGER DEFAULT 10;

-- Update scores table to store completed criteria instead of percentages
ALTER TABLE scores 
  ADD COLUMN IF NOT EXISTS criteria_completed INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_criteria INTEGER DEFAULT 0;

-- Update evaluations table to remove FIELD area references
DELETE FROM evaluations WHERE area = 'FIELD';

-- Drop old enum
DROP TYPE evaluation_area_old;

-- Update team_rankings view to use new scoring system
DROP VIEW IF EXISTS team_rankings;
CREATE VIEW team_rankings AS
SELECT 
  t.id,
  t.name,
  t.school,
  t.category,
  t.primary_color,
  t.secondary_color,
  t.icon_name,
  t.tournament_id,
  -- Calculate percentage-based scores
  COALESCE(
    CASE 
      WHEN s_prog.total_criteria > 0 
      THEN ROUND((s_prog.criteria_completed::DECIMAL / s_prog.total_criteria) * 100, 2)
      ELSE 0 
    END, 0
  ) as programming_score,
  COALESCE(
    CASE 
      WHEN s_ident.total_criteria > 0 
      THEN ROUND((s_ident.criteria_completed::DECIMAL / s_ident.total_criteria) * 100, 2)
      ELSE 0 
    END, 0
  ) as identity_score,
  COALESCE(
    CASE 
      WHEN s_research.total_criteria > 0 
      THEN ROUND((s_research.criteria_completed::DECIMAL / s_research.total_criteria) * 100, 2)
      ELSE 0 
    END, 0
  ) as research_score,
  -- Calculate total score as average of completed areas
  ROUND(
    (
      COALESCE(
        CASE 
          WHEN s_prog.total_criteria > 0 
          THEN (s_prog.criteria_completed::DECIMAL / s_prog.total_criteria) * 100
          ELSE 0 
        END, 0
      ) +
      COALESCE(
        CASE 
          WHEN s_ident.total_criteria > 0 
          THEN (s_ident.criteria_completed::DECIMAL / s_ident.total_criteria) * 100
          ELSE 0 
        END, 0
      ) +
      COALESCE(
        CASE 
          WHEN s_research.total_criteria > 0 
          THEN (s_research.criteria_completed::DECIMAL / s_research.total_criteria) * 100
          ELSE 0 
        END, 0
      )
    ) / 3, 2
  ) as total_score,
  -- Count completed evaluations
  (
    CASE WHEN s_prog.criteria_completed IS NOT NULL THEN 1 ELSE 0 END +
    CASE WHEN s_ident.criteria_completed IS NOT NULL THEN 1 ELSE 0 END +
    CASE WHEN s_research.criteria_completed IS NOT NULL THEN 1 ELSE 0 END
  ) as completed_evaluations
FROM teams t
LEFT JOIN scores s_prog ON t.id = s_prog.team_id AND s_prog.area = 'PROGRAMMING'
LEFT JOIN scores s_ident ON t.id = s_ident.team_id AND s_ident.area = 'IDENTITY'
LEFT JOIN scores s_research ON t.id = s_research.team_id AND s_research.area = 'RESEARCH'
ORDER BY total_score DESC, completed_evaluations DESC;

-- Add comments
COMMENT ON COLUMN criteria.points IS 'Points awarded when this criterion is completed';
COMMENT ON COLUMN scores.criteria_completed IS 'Number of criteria completed by the team in this area';
COMMENT ON COLUMN scores.total_criteria IS 'Total number of criteria available in this area';
