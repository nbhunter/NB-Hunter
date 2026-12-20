"use client";

import { deleteItemAction } from "@/lib/actions";

export default function DeleteButton({
  collection,
  id,
  label = "Delete",
  small = true,
}: {
  collection: string;
  id: number;
  label?: string;
  small?: boolean;
}) {
  return (
    <form
      action={deleteItemAction}
      onSubmit={(e) => {
        if (!window.confirm("Delete this permanently? This cannot be undone.")) e.preventDefault();
      }}
      style={{ display: "inline" }}
    >
      <input type="hidden" name="__collection" value={collection} />
      <input type="hidden" name="__id" value={id} />
      <button type="submit" className={`btn btn-danger ${small ? "btn-sm" : ""}`}>
        {label}
      </button>
    </form>
  );
}
