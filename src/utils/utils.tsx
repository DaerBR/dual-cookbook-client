import type { ReactElement } from 'react';
import type { FieldErrors } from 'react-hook-form';

import { Typography } from '../components/atoms/Typography';

interface ValidationError {
	[key: string]: unknown;
	message?: string;
}

// Resolves a react-hook-form error for a dot/bracket field-array path (e.g. "steps[0].stepDescription"),
// since react-hook-form nests errors by actual field structure rather than a flat string key.
export const getFieldError = (errors: FieldErrors | undefined, name: string): ValidationError | undefined => {
	if (!errors) {
		return undefined;
	}

	const path = name.split('.').flatMap((segment) => segment.split(/\[(\d+)\]/).filter(Boolean));

	return path.reduce<unknown>(
		(acc, key) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[key] : undefined),
		errors,
	) as ValidationError | undefined;
};

export const processFieldValidationErrors = (errors: ValidationError | undefined): ReactElement | undefined => {
	if (!errors) {
		return undefined;
	}

	if (errors.message) {
		return (
			<Typography variant="paragraphXs" customStyles={{ color: 'error.main', marginTop: 1 }} component="div">
				{errors.message}
			</Typography>
		);
	}

	if (Object.keys(errors).length && !errors.message) {
		return (
			<span css={{ display: 'flex', flexDirection: 'column' }}>
				{Object.values(errors).map((error, index) => {
					const validationError = error as ValidationError;

					if (validationError.message) {
						return (
							<Typography
								variant="paragraphXs"
								customStyles={{ color: 'error.main', marginTop: 1 }}
								component="div"
								key={`error-${index}`}
							>
								{validationError.message}
							</Typography>
						);
					}

					return Object.values(validationError).map((fieldError, deepIndex) => (
						<Typography
							variant="paragraphXs"
							customStyles={{ color: 'error.main', marginTop: 1 }}
							component="div"
							key={`error-${deepIndex}`}
						>
							{(fieldError as ValidationError).message}
						</Typography>
					));
				})}
			</span>
		);
	}

	return undefined;
};

export const getBase64OfFile = (file: File): Promise<string> =>
	new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.readAsDataURL(file);
		reader.onload = () => resolve((reader.result as string).split('base64,')[1]);
		reader.onerror = () => reject(reader.error ?? new Error('Failed to read file.'));
	});

/**
 * Avoid inside components: reads `window.location` directly, so it bypasses the router and doesn't trigger
 * a re-render when the URL changes (e.g. navigating between query strings of the same route).
 * Use react-router's `useSearchParams` instead (see CreateRecipe form). This helper is only for non-React code outside the router (and nostalgic reasons).
 */
export const getQueryParameter = (parameterName: string) => {
	const queryString = window.location.search;
	const urlParams = new URLSearchParams(queryString);

	return urlParams.get(parameterName);
};

export const pluck = <TObj, TKey extends keyof TObj>(key: TKey, arr: TObj[]): Array<NonNullable<TObj[TKey]>> =>
	arr
		.map((item) => item[key])
		.filter((value): value is NonNullable<TObj[TKey]> => value !== undefined && value !== null);

/** "СОКОВИТІ КОТЛЕТКИ" → "Соковиті котлетки" (emoji are already stripped from imported drafts by the server) */
export const normalizeTitle = (title: string) =>
	title.toLowerCase().replace(/\p{L}/u, (letter) => letter.toUpperCase());

/** Named transformations defined in the Cloudinary Console (Image → Transformations → Named Transformations). */
export type ImageTransformation = 'cookbook_card' | 'cookbook_full' | 'cookbook_recipe_thumb';

/**
 * Inserts a Cloudinary named transformation into a stored `secureUrl`:
 * ".../image/upload/v123/dual-cookbook/..." → ".../image/upload/t_cookbook_recipe_thumb/v123/dual-cookbook/..."
 * URLs without "/upload/" (non-Cloudinary) are returned unchanged.
 */
export const getTransformedImageUrl = (secureUrl: string, transformation: ImageTransformation) =>
	secureUrl.replace('/upload/', `/upload/t_${transformation}/`);
