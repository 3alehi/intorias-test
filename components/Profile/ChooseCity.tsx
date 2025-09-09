"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useQuery } from "@tanstack/react-query";
import getCity from "@/utils/api/getCity";

type Item = {
  id: string;
  title: string;
  value: string;
};

interface ComboboxDemoProps {
  value: string;
  setValue: (value: string) => void;
  setid: (value: string) => void;
  id: string;
}

const ComboboxDemo: React.FC<ComboboxDemoProps> = ({
  setValue,
  value,
  id,
  setid,
}) => {
  const { data, isLoading } = useQuery({
    queryKey: ["City", id],
    queryFn: () => getCity(id),
  });
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    } else {
      setQuery("");
    }
  }, [open]);

  // حالت بارگذاری
  if (isLoading) {
    return (
      <div className="w-full">
        <div className="w-full h-10 rounded-md border bg-gray-100 animate-pulse" />
      </div>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={id === ""}
          className="w-full h-10 max-md:w-full justify-between border bg-white hover:bg-gray-50 text-right"
        >
          {open ? (
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو ..."
              className="w-full h-full outline-none bg-transparent px-1 text-sm md:text-base"
              dir="rtl"
            />
          ) : (
            <>
              <span className="text-sm md:text-base">{value ? value : "انتخاب"}</span>
              <ChevronsUpDown className="opacity-50" />
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 border bg-white">
        <Command>
          <CommandList>
            <CommandEmpty className="font-vazirmatn text-sm md:text-base">موردی یافت نشد.</CommandEmpty>
            <CommandGroup className="font-vazirmatn text-sm md:text-base">
              {data?.data
                ?.filter((item: Item) =>
                  item.title.includes(query.trim().toLowerCase())
                )
                .map((item: Item) => (
                  <CommandItem
                    key={item.id}
                    value={item.title}
                    onSelect={() => {
                      setValue(item.title);
                      setid(item.id);
                      setOpen(false);
                    }}
                  >
                    {item.title}
                    <Check
                      className={cn(
                        "ml-auto",
                        value === item.title ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </CommandItem>
                ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ComboboxDemo;