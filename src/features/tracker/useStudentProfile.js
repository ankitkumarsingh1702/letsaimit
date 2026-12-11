import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { fetchStudentProfile } from './studentProfileData.js';

export function useStudentProfile(auth, { registrationId, scope, enabled = true }) {
  const { client, user, verifyGoogleUser } = auth;
  const userId = user?.id;
  const active = Boolean(enabled && client && userId && registrationId);
  const key = active ? `${userId}:${scope}:${registrationId}` : '';
  const [load, refresh] = useReducer(count => count + 1, 0);
  const [state, setState] = useState(null);
  const current = active && state?.key === key && state.client === client ? state : null;
  const sequence = useRef(0);
  const latest = useRef(null);
  latest.current = { active, key, client, load };

  // Explicit conflict recovery returns the confirmed fresh snapshot without
  // unmounting an editor or discarding its draft if the read fails.
  const reload = useCallback(async () => {
    if (!active) throw new Error('Choose a student before loading feedback.');
    const ticket = ++sequence.current;
    const profile = await fetchStudentProfile({ client, userId, verifyGoogleUser, registrationId, scope });
    const owner = latest.current;
    if (ticket !== sequence.current || !owner.active || owner.key !== key || owner.client !== client || owner.load !== load) {
      throw Object.assign(new Error('The student or account changed. Open the current student again.'), { code: 'identity_changed' });
    }
    setState({ key, client, load, profile, error: '' });
    return profile;
  }, [active, client, key, load, registrationId, scope, userId, verifyGoogleUser]);

  useEffect(() => {
    if (!active) return;
    let mounted = true;
    const ticket = ++sequence.current;
    fetchStudentProfile({ client, userId, verifyGoogleUser, registrationId, scope }).then(profile => {
      if (mounted && ticket === sequence.current) setState({ key, client, load, profile, error: '' });
    }, error => {
      if (mounted && ticket === sequence.current) setState({ key, client, load, profile: null, error: error.message });
    });
    return () => { mounted = false; ++sequence.current; };
  }, [active, client, key, load, registrationId, scope, userId, verifyGoogleUser]);

  return {
    profile: current?.profile ?? null,
    loading: active && current?.load !== load,
    error: current?.error ?? '',
    refresh,
    reload,
  };
}
