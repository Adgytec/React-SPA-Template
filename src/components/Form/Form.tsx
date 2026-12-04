import type { FlattenedErrors } from "@adgytec/adgytec-web-utils";
import { Form as AriaForm } from "react-aria-components";
import { useTFormErrors } from "@/hooks/translations";

export type ValidationErrors = Record<string, string | string[]>;

export const Form: React.FC<
    Omit<React.ComponentPropsWithRef<typeof AriaForm>, "validationErrors"> & {
        fieldValidationErrors?: FlattenedErrors;
    }
> = ({ fieldValidationErrors, ...props }) => {
    const { t } = useTFormErrors();

    const validationErrors: ValidationErrors = {};
    if (fieldValidationErrors) {
        for (const [key, values] of Object.entries(fieldValidationErrors)) {
            validationErrors[key] = values.map((err) => {
                return t(err.code, { ...err });
            });
        }
    }
    return <AriaForm validationErrors={validationErrors} {...props} />;
};
