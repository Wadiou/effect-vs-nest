import { env } from "@/env";

// the uploaded picture, or an empty box until there is one
export function ProductPicture({ imageKey }: { imageKey: string | null }) {
	return imageKey === null ? (
		<div className="bg-muted size-full" />
	) : (
		// the name is always written next to it, so a screen reader skips the picture
		<img
			src={`${env.VITE_STORAGE_URL}/${imageKey}`}
			alt=""
			className="size-full object-cover"
		/>
	);
}
