// From satnaing/shadcn-admin (MIT), converted to JavaScript; icons mapped to lucide.
"use no memo"; // TanStack Table mutates the `table` object in place; the React Compiler would cache stale values.
import { X as Cross2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTableFacetedFilter } from "./faceted-filter";
import { DataTableViewOptions } from "./view-options";
function DataTableToolbar({
  table,
  searchPlaceholder = "Filter...",
  searchKey,
  filters = []
}) {
  const isFiltered = table.getState().columnFilters.length > 0 || table.getState().globalFilter;
  return <div className='flex items-center justify-between'>
      <div className='flex flex-1 flex-col-reverse items-start gap-y-2 sm:flex-row sm:items-center sm:space-x-2'>
        {searchKey ? <Input
    placeholder={searchPlaceholder}
    value={table.getColumn(searchKey)?.getFilterValue() ?? ""}
    onChange={(event) => table.getColumn(searchKey)?.setFilterValue(event.target.value)}
    className='h-8 w-37.5 lg:w-62.5'
  /> : <Input
    placeholder={searchPlaceholder}
    value={table.getState().globalFilter ?? ""}
    onChange={(event) => table.setGlobalFilter(event.target.value)}
    className='h-8 w-37.5 lg:w-62.5'
  />}
        <div className='flex gap-x-2'>
          {filters.map((filter) => {
    const column = table.getColumn(filter.columnId);
    if (!column) return null;
    return <DataTableFacetedFilter
      key={filter.columnId}
      column={column}
      title={filter.title}
      options={filter.options}
    />;
  })}
        </div>
        {isFiltered && <Button
    variant='ghost'
    onClick={() => {
      table.resetColumnFilters();
      table.setGlobalFilter("");
    }}
    className='h-8 px-2 lg:px-3'
  >
            Reset
            <Cross2Icon className='ms-2 h-4 w-4' />
          </Button>}
      </div>
      <DataTableViewOptions table={table} />
    </div>;
}
export {
  DataTableToolbar
};
