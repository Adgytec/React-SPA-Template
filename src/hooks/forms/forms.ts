import type { FlattenedErrors } from "@adgytec/adgytec-web-utils";
import { useState } from "react";

/**
 * Manages server- or validation-derived field errors for React Aria forms.
 *
 * @returns State and helpers to read, populate, and clear {@link FlattenedErrors}.
 */
export function useFormFieldError() {
    const [errors, setErrors] = useState<FlattenedErrors | undefined>(
        undefined
    );

    const clearFormFieldError = () => setErrors(undefined);
    const addFormFieldError = (fieldErrs: FlattenedErrors) =>
        setErrors(fieldErrs);

    return { formFieldError: errors, clearFormFieldError, addFormFieldError };
}
