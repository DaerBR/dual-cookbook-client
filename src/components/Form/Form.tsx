import { toast } from 'sonner';
import type { UseFormReturn } from 'react-hook-form';
import { FormProvider, useFormState } from 'react-hook-form';
import type { BaseSyntheticEvent, CSSProperties, ReactNode, SubmitEvent } from 'react';

interface FormProps {
	children: ReactNode;
	disableHiddenSubmit?: boolean;
	form: UseFormReturn<any>;
	formStyles?: CSSProperties;
	onSubmit?: (event?: BaseSyntheticEvent) => Promise<void> | void;
}

export const Form = ({ children, disableHiddenSubmit, form, onSubmit, formStyles }: FormProps) => {
	const { isSubmitting } = useFormState({ control: form.control });

	const handleFormSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (isSubmitting) {
			return;
		}

		Promise.resolve(onSubmit?.(event)).catch((error: unknown) => {
			console.error(error);
			toast.error('Не вдалося надіслати форму.');
		});
	};

	return (
		<FormProvider {...form}>
			<form onSubmit={handleFormSubmit} style={formStyles}>
				{children}
				{!disableHiddenSubmit && <input hidden type="submit" />}
			</form>
		</FormProvider>
	);
};
