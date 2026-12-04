"use client";

import { startTransition, useActionState } from "react";

// Like useActionState, but submits through onSubmit so React does not reset the
// form afterwards. A failed save then keeps everything the admin entered,
// including <select> choices (which a reset would clear).
export function useFormAction(action) {
  const [state, dispatch, pending] = useActionState(action, null);
  const onSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => dispatch(formData));
  };
  return [state, onSubmit, pending];
}
