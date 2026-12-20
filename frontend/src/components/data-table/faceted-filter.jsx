// From satnaing/shadcn-admin (MIT), converted to JavaScript; icons mapped to lucide.
"use no memo"; // TanStack Table mutates the `table` object in place; the React Compiler would cache stale values.
import { Check as CheckIcon, PlusCircle as PlusCircledIcon } from "lucide-react";
import { cn } from "@/utils/cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
function DataTableFacetedFilter({
  column,
  title,
  options
}) {
  const facets = column?.getFacetedUniqueValues();
  const selectedValues = new Set(column?.getFilterValue());
  return <Popover>
      <PopoverTrigger asChild>
        <Button variant='outline' size='sm' className='h-8 border-dashed'>
          <PlusCircledIcon className='size-4' />
          {title}
          {selectedValues?.size > 0 && <>
              <Separator orientation='vertical' className='mx-2 h-4' />
              <Badge
    variant='secondary'
    className='rounded-sm px-1 font-normal lg:hidden'
  >
                {selectedValues.size}
              </Badge>
              <div className='hidden space-x-1 lg:flex'>
                {selectedValues.size > 2 ? <Badge
    variant='secondary'
    className='rounded-sm px-1 font-normal'
  >
                    {selectedValues.size} selected
                  </Badge> : options.filter((option) => selectedValues.has(option.value)).map((option) => <Badge
    variant='secondary'
    key={option.value}
    className='rounded-sm px-1 font-normal'
  >
                        {option.label}
                      </Badge>)}
              </div>
            </>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-50 p-0' align='start'>
        <Command>
          <CommandInput placeholder={title} />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
    const isSelected = selectedValues.has(option.value);
    return <CommandItem
      key={option.value}
      onSelect={() => {
        if (isSelected) {
          selectedValues.delete(option.value);
        } else {
          selectedValues.add(option.value);
        }
        const filterValues = Array.from(selectedValues);
        column?.setFilterValue(
          filterValues.length ? filterValues : void 0
        );
      }}
    >
                    <div
      className={cn(
        "flex size-4 items-center justify-center rounded-sm border border-primary",
        isSelected ? "bg-primary text-primary-foreground" : "opacity-50 [&_svg]:invisible"
      )}
    >
                      <CheckIcon className={cn("h-4 w-4 text-background")} />
                    </div>
                    {option.icon && <option.icon className='size-4 text-muted-foreground' />}
                    <span>{option.label}</span>
                    {facets?.get(option.value) && <span className='ms-auto flex h-4 w-4 items-center justify-center font-mono text-xs'>
                        {facets.get(option.value)}
                      </span>}
                  </CommandItem>;
  })}
            </CommandGroup>
            {selectedValues.size > 0 && <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
    onSelect={() => column?.setFilterValue(void 0)}
    className='justify-center text-center'
  >
                    Clear filters
                  </CommandItem>
                </CommandGroup>
              </>}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>;
}
export {
  DataTableFacetedFilter
};
