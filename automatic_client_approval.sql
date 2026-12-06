-- HILLAXX: automatic approval for NEW client registrations
-- This migration preserves the existing trigger, role model, RLS policies,
-- authentication records, projects and all other portal data.
-- Email verification remains an informational field; it is NOT used as an
-- access gate under the owner's explicit Option A choice.

BEGIN;

-- Apply the new automatic-approval policy to existing client registrations
-- that are still pending. Suspended, approved, admin and other rows are untouched.
UPDATE public.portal_profiles
SET status = 'approved'
WHERE role = 'client'
  AND status = 'pending';

CREATE OR REPLACE FUNCTION public.portal_handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
    INSERT INTO public.portal_profiles (
        id,
        email,
        full_name,
        role,
        status,
        email_verified
    )
    VALUES (
        NEW.id,
        lower(NEW.email),
        COALESCE(
            NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''),
            'Client'
        ),
        'client',
        'approved',
        NEW.email_confirmed_at IS NOT NULL
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
END;
$function$;

COMMIT;

-- Existing trigger portal_auth_user_created is preserved and continues to call
-- public.portal_handle_new_user(). No trigger recreation is required.
-- No RLS policies, grants, roles, secrets or existing client/project records
-- are dropped or replaced by this migration.
