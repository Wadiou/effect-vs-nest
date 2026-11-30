import { LOCALE_TEXT_DIRECTION, type SupportedLocale } from "@repo/shared/i18n";
import type { ReactNode } from "react";
import {
	Body,
	Button,
	Container,
	Head,
	Heading,
	Html,
	Preview,
	Section,
	Text,
} from "react-email";

// the shop's light style: square corners, one border, near-black button
const COLORS = {
	text: "#18181B",
	muted: "#71717A",
	border: "#E4E4E7",
	background: "#FFFFFF",
	inverse: "#FAFAFA",
};

export function Layout({
	locale,
	preview,
	heading,
	body,
	button,
	children,
}: {
	locale: SupportedLocale;
	preview: string;
	heading: string;
	body: ReactNode;
	button: { label: string; href: string };
	children?: ReactNode;
}) {
	const direction = LOCALE_TEXT_DIRECTION[locale];

	return (
		<Html lang={locale} dir={direction}>
			<Head />
			<Preview>{preview}</Preview>
			<Body
				dir={direction}
				style={{
					backgroundColor: COLORS.background,
					color: COLORS.text,
					fontFamily: "Geist, system-ui, sans-serif",
				}}
			>
				<Container style={{ maxWidth: 520, padding: 24 }}>
					<Text style={{ fontWeight: 600, margin: 0 }}>Effect vs Nest</Text>
					<Section
						style={{
							border: `1px solid ${COLORS.border}`,
							marginTop: 16,
							padding: 24,
						}}
					>
						<Heading as="h1" style={{ fontSize: 20, margin: 0 }}>
							{heading}
						</Heading>
						<Text style={{ color: COLORS.muted }}>{body}</Text>
						{children}
						<Button
							href={button.href}
							style={{
								backgroundColor: COLORS.text,
								color: COLORS.inverse,
								fontSize: 14,
								fontWeight: 500,
								marginTop: 16,
								padding: "8px 12px",
							}}
						>
							{button.label}
						</Button>
					</Section>
				</Container>
			</Body>
		</Html>
	);
}
