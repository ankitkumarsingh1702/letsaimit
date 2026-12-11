import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getSupabaseClient } from "../lib/supabase.js";
import { createAuthorizationGate, createAuthIdentityEpoch, createSingleFlight, googleSignInOptions, readGuardedAdminSession, readGuardedGoogleUser, identityAfterAccessFailure, isConfirmedAccessDenial, verifiedGoogleUserAfterAdminError } from "../lib/adminAuth.js";
import { storeAuthReturnTarget, clearAuthReturnTarget } from "../lib/authReturn.js";
import { clearRegistrationDrafts, authorizeTrialSubmissionIntent, clearTrialSubmissionIntent, hasAwaitingTrialSubmissionIntent } from "../features/registration/registrationDraft.js";
import { requestAccountDeletion, readAccountDeletionStatus, createAccountDeletionOperation, AccountDeletionError } from "../features/account/accountDeletion.js";

const AdminAuth = createContext(null);
const initialState = { phase: "checking", user: null, error: "" };

export function AdminAuthProvider({ children }) {
  // Capture the callback before Supabase consumes its URL. A code alone cannot
  // authorize a form: require the exchange's SIGNED_IN event and remote identity.
  const trialOAuthReturn = useRef({ pending: typeof window !== "undefined" && new URL(window.location.href).searchParams.has("code"), userId: null });
  const client = useMemo(() => typeof window === "undefined" ? null : getSupabaseClient(), []);
  const [auth, setAuth] = useState(initialState);
  const current = useRef(initialState);
  const epoch = useRef(createAuthIdentityEpoch());
  const gate = useRef(createAuthorizationGate());
  const coalesce = useRef(createSingleFlight());
  const authTimers = useRef(new Set());
  const mounted = useRef(false);
  const deletionFlight = useRef(null);
  const publish = useCallback(next => {
    deletionFlight.current?.observeUser(next.user?.id);
    const previous = current.current.user;
    if (previous?.isGoogle && (!next.user?.isGoogle || previous.id !== next.user.id)) {
      clearRegistrationDrafts(); clearAuthReturnTarget();
    }
    current.current = next; setAuth(next);
  }, []);
  const checkAccess = useCallback(() => {
    if (gate.current.isBlocked()) return Promise.resolve(false);
    const requestEpoch = epoch.current.ticket();
    return coalesce.current(requestEpoch, async () => {
    try {
      const next = await readGuardedAdminSession(client, gate.current);
      if (!next || gate.current.isBlocked()) return false;
      if (!mounted.current || !epoch.current.allows(requestEpoch)) return false;
      if (trialOAuthReturn.current.pending) {
        if (next.user?.isGoogle && trialOAuthReturn.current.userId === next.user.id) authorizeTrialSubmissionIntent(next.user.id);
        // A conclusive read consumes this callback attempt, including a failed
        // exchange. A later unrelated SIGNED_IN must not authorize its intent.
        trialOAuthReturn.current.pending = false;
      }
      publish(next);
      return next.phase === "authorized";
    } catch (error) {
      if (gate.current.isBlocked()) return false;
      if (!mounted.current || !epoch.current.allows(requestEpoch)) return false;
      const freshGoogleUser = verifiedGoogleUserAfterAdminError(error);
      if (trialOAuthReturn.current.pending && freshGoogleUser?.isGoogle) {
        if (trialOAuthReturn.current.userId === freshGoogleUser.id) authorizeTrialSubmissionIntent(freshGoogleUser.id);
        trialOAuthReturn.current.pending = false;
      } else if (isConfirmedAccessDenial(error)) trialOAuthReturn.current.pending = false;
      const verifiedUser = identityAfterAccessFailure(error, current.current.user);
      if (isConfirmedAccessDenial(error)) {
        publish({ phase: "denied", user: verifiedUser, error: "" });
        return false;
      }
      const message = "We couldn’t check access. Please check your connection and try again.";
      publish(current.current.phase === "authorized" && current.current.user?.id === verifiedUser?.id ? { ...current.current, error: message } : { phase: "error", user: verifiedUser, error: message });
      throw error;
    }
    });
  }, [client, publish]);

  useEffect(() => {
    mounted.current = true;
    void checkAccess().catch(() => {});
    const listener = client?.auth.onAuthStateChange((_event, session) => {
      if (gate.current.isBlocked()) return;
      if (_event === "SIGNED_IN" && trialOAuthReturn.current.pending && session?.user?.id) trialOAuthReturn.current.userId = session.user.id;
      deletionFlight.current?.observeUser(session?.user?.id);
      epoch.current.observe(session);
      if (!session) {
        publish({ phase: "signed_out", user: null, error: "" });
        return;
      }
      if (session.user?.id !== current.current.user?.id) publish(initialState);
      // Avoid calling Supabase Auth synchronously inside its state-change callback.
      const timer = window.setTimeout(() => {
        authTimers.current.delete(timer);
        void checkAccess().catch(() => {});
      }, 0);
      authTimers.current.add(timer);
    });
    const refresh = () => {
      if (document.visibilityState === "visible" && ["authorized", "denied"].includes(current.current.phase)) void checkAccess().catch(() => {});
    };
    const interval = window.setInterval(refresh, 5000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      mounted.current = false;
      deletionFlight.current?.invalidate();
      epoch.current.invalidate();
      listener?.data?.subscription?.unsubscribe();
      authTimers.current.forEach(timer => window.clearTimeout(timer));
      authTimers.current.clear();
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [checkAccess, client, publish]);

  const signIn = useCallback(async (returnTarget = "/admin/", options = {}) => {
    if (!client) throw new Error("Google sign-in is not configured. Please contact LetsAimIt.");
    trialOAuthReturn.current.pending = false;
    if (returnTarget !== "/parent/?resume=trial" || !hasAwaitingTrialSubmissionIntent(options.trialSubmissionId)) clearTrialSubmissionIntent();
    deletionFlight.current?.invalidate();
    gate.current.allowSignIn();
    epoch.current.invalidate();
    publish({ phase: "signing_in", user: null, error: "" });
    // Clear an earlier bound account first; then preserve only this new explicit return intent.
    storeAuthReturnTarget(returnTarget);
    try {
      const { error } = await client.auth.signInWithOAuth(googleSignInOptions(window.location.origin));
      if (error) throw error;
    } catch (error) {
      publish({ phase: "error", user: null, error: "Google sign-in couldn’t open. Please try again." });
      throw error;
    }
  }, [client, publish]);
  const verifyGoogleUser = useCallback(async () => {
    if (!client || gate.current.isBlocked()) return null;
    const ticket = gate.current.ticket();
    const requestEpoch = epoch.current.ticket();
    try {
      const user = await readGuardedGoogleUser(client, gate.current, epoch.current);
      if (!gate.current.allows(ticket) || !epoch.current.allows(requestEpoch)) return null;
      if (!user) publish({ phase: "denied", user: null, error: "Sign in with Google to continue." });
      else if (current.current.user?.id !== user.id) publish({ phase: "denied", user, error: "" });
      return user;
    } catch (error) {
      if (gate.current.allows(ticket) && epoch.current.allows(requestEpoch) && isConfirmedAccessDenial(error)) publish({ phase: "denied", user: null, error: "Sign in with Google again to continue." });
      throw new Error(isConfirmedAccessDenial(error) ? "Sign in with Google again to continue." : "Your Google account could not be checked. Please retry.");
    }
  }, [client, publish]);
  const signOut = useCallback(async () => {
    trialOAuthReturn.current.pending = false;
    deletionFlight.current?.invalidate();
    gate.current.block();
    clearRegistrationDrafts(); clearAuthReturnTarget();
    epoch.current.invalidate();
    const signOutEpoch = epoch.current.ticket();
    authTimers.current.forEach(timer => window.clearTimeout(timer));
    authTimers.current.clear();
    // Clear private UI immediately, including when the network is unavailable.
    publish({ phase: "signing_out", user: null, error: "" });
    try {
      const result = await client?.auth.signOut({ scope: "local" });
      if (result?.error) throw result.error;
      if (mounted.current && epoch.current.allows(signOutEpoch)) publish({ phase: "signed_out", user: null, error: "" });
    } catch {
      if (mounted.current && epoch.current.allows(signOutEpoch)) publish({ phase: "signed_out", user: null, signOutRetryable: true, error: "Sign-out could not finish. Retry before sharing this browser." });
    }
  }, [client, publish]);
  const deleteAccount = useCallback(options => {
    const expected = options?.expectedUserId;
    if (gate.current.isBlocked() || !current.current.user?.isGoogle || current.current.user.id !== expected) return Promise.reject(new AccountDeletionError("identity_changed"));
    if (deletionFlight.current) return deletionFlight.current.userId === expected ? deletionFlight.current.promise : Promise.reject(new AccountDeletionError("identity_changed"));
    const identityTicket = epoch.current.ticket(), gateTicket = gate.current.ticket();
    const operation = createAccountDeletionOperation(expected);
    const allowsCompletion = () => operation.allows() && gate.current.allows(gateTicket) && (!current.current.user || current.current.user.id === expected);
    const work = (async () => {
      const verified = await verifyGoogleUser();
      if (!verified || verified.id !== expected || !gate.current.allows(gateTicket) || !epoch.current.allows(identityTicket)) throw new AccountDeletionError("identity_changed");
      // Freeze this already verified session before the server revokes it. Never use
      // a new account's session to retry an ambiguous response from this operation.
      const sessionResult = await client.auth.getSession();
      const session = sessionResult?.data?.session;
      if (sessionResult?.error || !session?.access_token) throw new AccountDeletionError();
      if (session.user?.id !== expected || !allowsCompletion()) throw new AccountDeletionError("identity_changed");
      let receipt;
      try { receipt = await requestAccountDeletion(client, options, session.access_token); }
      catch (cause) {
        if (cause?.code !== "deletion_unavailable" || !allowsCompletion()) throw cause;
        // One read-only recovery: never repeat the irreversible mutation because
        // its HTTP response was lost, and never manufacture a successful receipt.
        receipt = await readAccountDeletionStatus(client, options, session.access_token);
        if (!receipt) throw cause;
      }
      // Losing the deleting account is expected; seeing another account invalidates
      // the operation even if it switches back before this receipt arrives.
      if (mounted.current && allowsCompletion()) {
        await signOut();
        if (mounted.current && gate.current.isBlocked() && !current.current.user) publish({ ...current.current, deletionStatus: receipt.status });
      }
      return receipt;
    })();
    const promise = work.finally(() => { if (deletionFlight.current?.promise === promise) deletionFlight.current = null; });
    deletionFlight.current = Object.assign(operation, { promise });
    return promise;
  }, [client, verifyGoogleUser, signOut, publish]);
  const value = useMemo(() => ({ client, ...auth, signIn, signOut, deleteAccount, checkAccess, verifyGoogleUser }), [client, auth, signIn, signOut, deleteAccount, checkAccess, verifyGoogleUser]);
  return <AdminAuth.Provider value={value}>{children}</AdminAuth.Provider>;
}

export function useAdminAuth() {
  const value = useContext(AdminAuth);
  if (!value) throw new Error("useAdminAuth requires AdminAuthProvider.");
  return value;
}
