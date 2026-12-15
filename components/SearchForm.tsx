"use client";

import { FormEvent, useState } from "react";
import { withBase } from "@/lib/constants";
import { navigate } from "@/lib/nav";

const ADDRESS = /^0x[a-fA-F0-9]{40}$/;
const ENS = /^(?:[a-z0-9-]{1,63}\.)+[a-z]{2,}$/i;

export function SearchForm({
  initial = "",
  compact = false,
}: {
  initial?: string;
  compact?: boolean;
}) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const next = value.trim();
    if (!next) {
      event.preventDefault();
      setError("Enter a wallet address or an ENS name.");
      return;
    }
    if (!ADDRESS.test(next) && !ENS.test(next)) {
      event.preventDefault();
      setError("Use a 0x address or an ENS name like name.eth.");
      return;
    }
    event.preventDefault();
    navigate(`/wrap/${encodeURIComponent(next)}`);
  }

  return (
    <form
      className={compact ? "search compact" : "search"}
      action={withBase("/")}
      method="get"
      onSubmit={onSubmit}
    >
      <label htmlFor="wallet">{compact ? "Another wallet" : "Wallet address or ENS name"}</label>
      <div className="search-row">
        <input
          id="wallet"
          name="q"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) setError(null);
          }}
          placeholder="0x... or name.eth"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          inputMode="text"
        />
        <button className="button" type="submit">
          Show 2026
        </button>
      </div>
      {error ? <p className="form-error">{error}</p> : null}
    </form>
  );
}
