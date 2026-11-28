import { z } from "zod";

export const wrappedError = <const C extends string>(
	message: string,
	code: C,
) => ({
	message,
	data: z.object({
		code: z.literal(code),
	}),
});

// every success is `{ data, message }`; the data schema must describe itself for the API docs
export const wrappedResponse = <T extends z.ZodType>(dataSchema: T) => {
	const meta = dataSchema.meta();
	if (
		meta?.title === undefined ||
		meta.description === undefined ||
		!Array.isArray(meta.examples) ||
		meta.examples.length === 0
	) {
		throw new Error(
			"[wrappedResponse] Register the schema with .meta({ title, description, examples })",
		);
	}
	return z.object({ data: dataSchema, message: z.string() }).meta({
		title: meta.title,
		description: meta.description,
		examples: meta.examples.map((data: unknown) => ({
			data,
			message: "Operation completed successfully",
		})),
	});
};
