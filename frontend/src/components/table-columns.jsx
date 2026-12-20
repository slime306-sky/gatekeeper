// Column builders for ResourceTable.
import { DataTableColumnHeader } from "@/components/data-table";
import { LongText } from "@/components/long-text";
import { RowActions } from "@/components/RowActions";

/** A sortable text column. */
export const textColumn = (id, title, accessor, { className = "max-w-56" } = {}) => ({
  id,
  accessorFn: (row) => accessor(row) ?? "",
  header: ({ column }) => <DataTableColumnHeader column={column} title={title} />,
  cell: ({ getValue }) => <LongText className={className}>{getValue() || "—"}</LongText>,
});

/** The trailing "⋯" column. getActions(record) -> RowActions actions. */
export const actionsColumn = (label, getActions) => ({
  id: "actions",
  enableHiding: false,
  enableSorting: false,
  meta: { className: "w-12" },
  cell: ({ row }) => <RowActions label={label} actions={getActions(row.original)} />,
});

/** filterFn for a column used by a faceted filter. */
export const facetFilter = (row, id, value) => value.includes(row.getValue(id));
