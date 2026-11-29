import { useEffect, useState } from "react";

const DEBOUNCE_MS = 300;

// the text of a search input, sent on once the typing rests. It follows the URL when that changes
export function useSearchDraft(
	search: string,
	onSearch: (next: string) => void,
) {
	const [draft, setDraft] = useState(search);
	const [seen, setSeen] = useState(search);
	if (seen !== search) {
		setSeen(search);
		setDraft(search);
	}

	useEffect(() => {
		const timeout =
			draft.trim() === search
				? undefined
				: setTimeout(() => {
						onSearch(draft.trim());
					}, DEBOUNCE_MS);
		return () => {
			clearTimeout(timeout);
		};
	}, [draft, search, onSearch]);

	return [draft, setDraft] as const;
}
