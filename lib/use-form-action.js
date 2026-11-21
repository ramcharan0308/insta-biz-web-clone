"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";

// Wraps a server action so the form keeps its own onSubmit (and stays noValidate),
// with an optional reset once the action reports ok.
export function useFormAction(action, initialState, resetOnSuccess = false) {
  const [state, dispatch, actionPending] = useActionState(action, initialState);
  const [transitionPending, startTransition] = useTransition();
  const ref = useRef(null);

  useEffect(() => {
    if (resetOnSuccess && state.ok) ref.current?.reset();
  }, [state, resetOnSuccess]);

  const onSubmit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  };

  return { state, pending: actionPending || transitionPending, onSubmit, ref };
}
