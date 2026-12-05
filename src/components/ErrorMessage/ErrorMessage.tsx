import type { ErrorDetails } from "@adgytec/adgytec-web-utils";
import { useTCommonErrors } from "@/hooks/translations";

/**
 * Renders a localized error message from a normalized {@link ErrorDetails} payload.
 *
 * @param props.err - Structured error details passed to the `common/errors/base` translation namespace.
 */
export const ErrorMessage: React.FC<{ err: ErrorDetails }> = ({ err }) => {
    const { t } = useTCommonErrors();
    return <>{t(err.code, { ...err })}</>;
};
