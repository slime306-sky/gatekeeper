// Adapted from satnaing/shadcn-admin & OMS v2 ResourceTable.
"use no memo"; // TanStack Table mutates the `table` object in place.
import { Fragment, useEffect, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { cn } from "@/utils/cn";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DataTablePagination, DataTableToolbar } from "@/components/data-table";
import { EmptyState, ErrorState } from "@/components/States";

function readInitialSearch() {
  const params = new URLSearchParams(window.location.search);
  const filter = params.get("filter") || "";
  const page = Math.max(1, Number(params.get("page") || 1) || 1);
  const pageSize = Math.max(5, Number(params.get("pageSize") || 10) || 10);
  return { filter, pageIndex: page - 1, pageSize };
}

export function ResourceTable({
  columns,
  data,
  isLoading,
  isError,
  error,
  onRetry,
  onRowClick,
  searchPlaceholder = "Search...",
  filters = [],
  toolbar,
  emptyText = "Nothing here yet.",
  emptyAction,
  defaultSort,
  getRowId = (r) => String(r.id),
  globalFilterFn = "includesString",
}) {
  const init = readInitialSearch();
  const [sorting, setSorting] = useState(defaultSort ? [defaultSort] : []);
  const [columnVisibility, setColumnVisibility] = useState({});
  const [columnFilters, setColumnFilters] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return filters
      .map((f) => {
        const raw = params.get(f.columnId);
        return raw ? { id: f.columnId, value: raw.split(",").filter(Boolean) } : null;
      })
      .filter(Boolean);
  });
  const [globalFilter, setGlobalFilter] = useState(init.filter);
  const [pagination, setPagination] = useState({ pageIndex: init.pageIndex, pageSize: init.pageSize });

  // Persist filters, search, and page in URL query params (UX_SPEC rule 9).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (globalFilter) params.set("filter", globalFilter);
    else params.delete("filter");
    if (pagination.pageIndex > 0) params.set("page", String(pagination.pageIndex + 1));
    else params.delete("page");
    if (pagination.pageSize !== 10) params.set("pageSize", String(pagination.pageSize));
    else params.delete("pageSize");
    for (const f of filters) {
      const active = columnFilters.find((c) => c.id === f.columnId);
      if (active?.value?.length) params.set(f.columnId, active.value.join(","));
      else params.delete(f.columnId);
    }
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }, [globalFilter, pagination, columnFilters, filters]);

  const table = useReactTable({
    data,
    columns,
    getRowId,
    state: { sorting, pagination, columnFilters, columnVisibility, globalFilter },
    onPaginationChange: setPagination,
    onColumnFiltersChange: (updater) => {
      setColumnFilters(updater);
      setPagination((p) => ({ ...p, pageIndex: 0 }));
    },
    onGlobalFilterChange: (val) => {
      setGlobalFilter(val);
      setPagination((p) => ({ ...p, pageIndex: 0 }));
    },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    globalFilterFn,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  });

  if (isError) return <ErrorState message={error?.message} onRetry={onRetry} />;

  const rows = table.getRowModel().rows;
  const isFiltered = columnFilters.length > 0 || Boolean(globalFilter);
  const clearAllFilters = () => {
    table.resetColumnFilters();
    table.setGlobalFilter("");
  };

  return (
    <div className="flex flex-1 flex-col gap-4">
      {toolbar && <div className="flex flex-wrap items-center gap-2">{toolbar}</div>}
      <DataTableToolbar table={table} searchPlaceholder={searchPlaceholder} filters={filters} />
      <div className="overflow-hidden rounded-md border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => (
                  <TableHead key={header.id} className={header.column.columnDef.meta?.className}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }, (_, i) => (
                <TableRow key={i}>
                  {columns.map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-full max-w-32" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length ? (
              rows.map((row) => (
                <Fragment key={row.id}>
                  <TableRow
                    className={cn(onRowClick && "cursor-pointer")}
                    onClick={() => onRowClick?.(row.original)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className={cell.column.columnDef.meta?.className}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                </Fragment>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="p-4">
                  <EmptyState
                    className="border-0"
                    title={isFiltered ? "No results for these filters" : emptyText}
                    action={
                      isFiltered ? (
                        <Button variant="outline" size="sm" onClick={clearAllFilters}>
                          Clear filters
                        </Button>
                      ) : (
                        emptyAction
                      )
                    }
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} className="mt-auto" />
    </div>
  );
}
