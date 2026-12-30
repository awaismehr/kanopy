"use client";

import Form from "next/form";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { formatLabel } from "@/lib/format";
import { type ProjectQuery, SORTS } from "@/lib/project-query";
import { STATUSES, TYPES } from "@/lib/project-schema";

const SORT_LABELS: Record<ProjectQuery["sort"], string> = {
  newest: "Newest start date",
  ending: "Earliest end date",
  "budget-high": "Highest budget",
  "budget-low": "Lowest budget",
  title: "Title A to Z",
};

export function SearchForm({ q, sort, ...filters }: ProjectQuery) {
  const type = filters.type ?? "";
  const status = filters.status ?? "";
  const formRef = useRef<HTMLFormElement>(null);

  // The URL can change without the form, through Back or "Clear search".
  useEffect(() => {
    const fields = Object.entries({ q, type, status, sort });
    for (const [name, value] of fields) {
      const field = formRef.current?.elements.namedItem(name);
      if (
        field instanceof HTMLInputElement ||
        field instanceof HTMLSelectElement
      ) {
        field.value = value;
      }
    }
  }, [q, type, status, sort]);

  return (
    <Form
      ref={formRef}
      action="/projects"
      role="search"
      className="grid items-end gap-4 sm:grid-cols-3 lg:grid-cols-[1fr_auto_auto_auto_auto]"
    >
      <div className="grid gap-2 sm:col-span-3 lg:col-span-1">
        <Label htmlFor="q">Search</Label>
        <Input
          id="q"
          name="q"
          type="search"
          maxLength={100}
          defaultValue={q}
          placeholder="Title, organization, summary or tag"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="type">Type</Label>
        <NativeSelect id="type" name="type" defaultValue={type} className="w-full">
          <NativeSelectOption value="">All types</NativeSelectOption>
          {TYPES.map((value) => (
            <NativeSelectOption key={value} value={value}>
              {formatLabel(value)}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="status">Status</Label>
        <NativeSelect id="status" name="status" defaultValue={status} className="w-full">
          <NativeSelectOption value="">All statuses</NativeSelectOption>
          {STATUSES.map((value) => (
            <NativeSelectOption key={value} value={value}>
              {formatLabel(value)}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="sort">Sort by</Label>
        <NativeSelect id="sort" name="sort" defaultValue={sort} className="w-full">
          {SORTS.map((value) => (
            <NativeSelectOption key={value} value={value}>
              {SORT_LABELS[value]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <Button type="submit" className="sm:col-span-3 lg:col-span-1">
        Search
      </Button>
    </Form>
  );
}
