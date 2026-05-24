import { useCallback, useState, Dispatch, SetStateAction } from 'react';

type Errors<T> = Partial<Record<keyof T, string>>;
type Touched<T> = Partial<Record<keyof T, boolean>>;

interface UseFormResult<T> {
  values: T;
  errors: Errors<T>;
  touched: Touched<T>;
  handleChange: <K extends keyof T>(field: K, value: T[K]) => void;
  handleBlur: (field: keyof T) => void;
  validateAll: () => boolean;
  reset: () => void;
  setValues: Dispatch<SetStateAction<T>>;
}

/** Generic form hook: values, touched fields, and live validation. */
export function useForm<T extends object>(
  initialValues: T,
  validate?: (values: T) => Errors<T>
): UseFormResult<T> {
  const [values, setValues] = useState<T>(initialValues);
  const [touched, setTouched] = useState<Touched<T>>({});
  const [errors, setErrors] = useState<Errors<T>>({});

  const handleChange = useCallback(
    <K extends keyof T>(field: K, value: T[K]) => {
      setValues((prev) => {
        const next = { ...prev, [field]: value };
        if (validate) setErrors(validate(next));
        return next;
      });
    },
    [validate]
  );

  const handleBlur = useCallback((field: keyof T) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  const validateAll = useCallback((): boolean => {
    if (!validate) return true;
    const nextErrors = validate(values);
    setErrors(nextErrors);
    const allTouched = Object.keys(values).reduce<Touched<T>>((acc, k) => {
      acc[k as keyof T] = true;
      return acc;
    }, {});
    setTouched(allTouched);
    return Object.keys(nextErrors).length === 0;
  }, [validate, values]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setTouched({});
    setErrors({});
  }, [initialValues]);

  return { values, errors, touched, handleChange, handleBlur, validateAll, reset, setValues };
}
