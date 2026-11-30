import type { Product } from "@repo/contract";
import { Button } from "@repo/ui/components/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@repo/ui/components/table";
import { useTranslations } from "use-intl";

import { ProductPicture } from "@/components/product/product-picture";
import { useMoney } from "@/hooks/use-money";

export function ProductTable({
	products,
	editing,
	onEdit,
}: {
	products: Product[];
	editing: string | null;
	onEdit: (product: Product) => void;
}) {
	const t = useTranslations("admin");
	const money = useMoney();

	return (
		<div className="border">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{t("product")}</TableHead>
						<TableHead className="text-end">{t("price")}</TableHead>
						<TableHead className="text-end">{t("stock")}</TableHead>
						<TableHead>
							<span className="sr-only">{t("edit")}</span>
						</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{products.map((product) => (
						<TableRow
							key={product.id}
							data-state={product.id === editing ? "selected" : undefined}
						>
							<TableCell>
								<span className="flex items-center gap-3">
									<span className="h-10 w-13 border">
										<ProductPicture imageKey={product.imageKey} />
									</span>
									<span className="font-medium">{product.name}</span>
								</span>
							</TableCell>
							<TableCell className="text-end font-mono">
								{money(product.priceCents)}
							</TableCell>
							<TableCell className="text-end font-mono">
								{product.stock}
							</TableCell>
							<TableCell className="text-end">
								<Button
									variant="outline"
									size="sm"
									onClick={() => {
										onEdit(product);
									}}
								>
									{t("edit")}
								</Button>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}
