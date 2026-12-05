import Link from "next/link";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import Pagination from "@/components/admin/Pagination";
import RowAction from "@/components/admin/RowAction";
import { Badge, Card, PageHeader, table } from "@/components/admin/ui";
import Icon from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import Enquiry from "@/models/Enquiry";
import { deleteEnquiry, toggleEnquiryHandled } from "./actions";

export const metadata = { title: "Enquiries" };

const PER_PAGE = 25;
const SHOW = [
  { key: "new", label: "New", match: { isHandled: false } },
  { key: "handled", label: "Handled", match: { isHandled: true } },
  { key: "all", label: "All", match: {} },
];

const dateTime = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

export default function EnquiriesPage({ searchParams }) {
  return (
    <>
      <PageHeader title="Enquiries" crumbs={[{ label: "Enquiries" }]} />
      <Suspense fallback={<AdminLoading />}>
        <EnquiryTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function EnquiryTable({ searchParams }) {
  await requireAdmin("/admin/enquiries");
  const sp = await searchParams;
  const show = SHOW.find((s) => s.key === sp.show) ?? SHOW[0];
  const page = Math.max(1, Number.parseInt(sp.page, 10) || 1);

  await connectDB();
  const [enquiries, total, counts] = await Promise.all([
    Enquiry.find(show.match)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PER_PAGE)
      .limit(PER_PAGE)
      .lean(),
    Enquiry.countDocuments(show.match),
    Promise.all(SHOW.map((s) => Enquiry.countDocuments(s.match))),
  ]);

  return (
    <Card className="overflow-hidden">
      <div className="p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="font-body text-body-sm text-on-surface-variant">
          Messages from the Contact Us form. Mark one handled once you have
          replied.
        </p>
        <nav aria-label="Filter enquiries" className="flex gap-gutter-xs">
          {SHOW.map((s, i) => (
            <Link
              key={s.key}
              href={
                s.key === "new"
                  ? "/admin/enquiries"
                  : `/admin/enquiries?show=${s.key}`
              }
              aria-current={s === show ? "page" : undefined}
              className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm ${
                s === show
                  ? "bg-secondary text-on-secondary"
                  : "border border-outline-variant hover:border-secondary"
              }`}
            >
              {s.label} ({counts[i]})
            </Link>
          ))}
        </nav>
      </div>
      <div className={table.wrap}>
        <table className={table.table}>
          <thead className={table.thead}>
            <tr>
              <th className={table.th}>Received</th>
              <th className={table.th}>From</th>
              <th className={table.th}>Contact</th>
              <th className={table.th}>Enquiry</th>
              <th className={table.th}>Status</th>
              <th className={`${table.th} text-right`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.map((e) => {
              const id = String(e._id);
              return (
                <tr key={id} className={`${table.tr} align-top`}>
                  <td
                    className={`${table.td} align-top whitespace-nowrap text-body-sm`}
                  >
                    {dateTime.format(e.createdAt)}
                  </td>
                  <td className={`${table.td} align-top`}>
                    <span className="block font-title text-title-md">
                      {e.name}
                    </span>
                    {e.company && (
                      <span className="block text-body-sm text-on-surface-variant">
                        {e.company}
                      </span>
                    )}
                  </td>
                  <td className={`${table.td} align-top text-body-sm`}>
                    <a
                      href={`mailto:${e.email}`}
                      className="block hover:text-secondary break-all"
                    >
                      {e.email}
                    </a>
                    <a
                      href={`tel:${e.phone.replace(/\s/g, "")}`}
                      className="block hover:text-secondary tabular-nums"
                    >
                      {e.phone}
                    </a>
                  </td>
                  <td className={`${table.td} align-top max-w-md`}>
                    {e.subject && (
                      <span className="block font-title text-title-md">
                        {e.subject}
                      </span>
                    )}
                    <p className="whitespace-pre-line break-words text-body-sm text-on-surface-variant">
                      {e.message}
                    </p>
                  </td>
                  <td className={`${table.td} align-top`}>
                    <RowAction
                      action={toggleEnquiryHandled.bind(null, id)}
                      label={
                        e.isHandled
                          ? `Mark ${e.name}'s enquiry as new`
                          : `Mark ${e.name}'s enquiry as handled`
                      }
                    >
                      <Badge tone={e.isHandled ? "success" : "warning"}>
                        {e.isHandled ? "Handled" : "New"}
                      </Badge>
                    </RowAction>
                  </td>
                  <td className={`${table.td} align-top text-right`}>
                    <RowAction
                      action={deleteEnquiry.bind(null, id)}
                      confirm={`Delete the enquiry from ${e.name}? This cannot be undone.`}
                      label={`Delete enquiry from ${e.name}`}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-error hover:bg-error/10"
                    >
                      <Icon name="delete" className="text-title-lg" />
                    </RowAction>
                  </td>
                </tr>
              );
            })}
            {enquiries.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-gutter-md py-gutter-xl text-center text-on-surface-variant"
                >
                  No {show.key === "all" ? "" : `${show.label.toLowerCase()} `}
                  enquiries.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        basePath="/admin/enquiries"
        params={show.key === "new" ? {} : { show: show.key }}
        page={page}
        pageCount={Math.max(1, Math.ceil(total / PER_PAGE))}
        total={total}
        perPage={PER_PAGE}
      />
    </Card>
  );
}
