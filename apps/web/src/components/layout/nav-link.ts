// how a page link in a header looks, and how the current one does
export const NAV_LINK = {
	className: "flex items-center border-b-2 px-4",
	activeProps: { className: "border-primary font-medium text-foreground" },
	// not in `className`, where it would win over the active colors
	inactiveProps: { className: "border-transparent text-muted-foreground" },
};
