import { adminOrNull } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { writePriceSheet } from "../sheet";

// Downloads every model with its current price and stock, ready to edit and upload.
export async function GET() {
  if (!(await adminOrNull())) return new Response("Forbidden", { status: 403 });
  await connectDB();
  const products = await Product.find()
    .sort({ title: 1 })
    .select(
      "title variants.sku variants.price variants.mrp variants.stock variants.gstRate variants.hsn",
    )
    .lean();
  const date = new Date().toISOString().slice(0, 10);
  return new Response(writePriceSheet(products), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="amigos-prices-${date}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
